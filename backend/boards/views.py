from django.contrib.auth import get_user_model
from django.db import transaction
from django.db.models import Max
from django.shortcuts import get_object_or_404
from django_filters.rest_framework import DjangoFilterBackend
from drf_spectacular.utils import extend_schema
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied, ValidationError
from rest_framework.filters import SearchFilter
from rest_framework.pagination import PageNumberPagination
from rest_framework.response import Response

from .models import Board, Column, Comment, Task
from .serializers import (
    AddMemberSerializer,
    BoardDetailSerializer,
    BoardSerializer,
    ColumnSerializer,
    CommentSerializer,
    MoveSerializer,
    TaskSerializer,
)
from .utils import accessible_boards

User = get_user_model()


class BoardViewSet(viewsets.ModelViewSet):
    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Board.objects.none()

        return accessible_boards(self.request.user)

    def get_serializer_class(self):
        if self.action == "retrieve":
            return BoardDetailSerializer
        if self.action == "add_member":
            return AddMemberSerializer
        return BoardSerializer

    def perform_create(self, serializer):
        board = serializer.save(owner=self.request.user)
        board.members.add(self.request.user)
        for position, title in enumerate(["Qilinadi", "Jarayonda", "Tugadi"]):
            Column.objects.create(board=board, title=title, position=position)

    def perform_destroy(self, instance):
        if instance.owner != self.request.user:
            raise PermissionDenied("Doskani faqat egasi o'chira oladi.")
        instance.delete()

    @extend_schema(request=AddMemberSerializer)
    @action(detail=True, methods=["post"], url_path="add-member")
    def add_member(self, request, pk=None):
        board = self.get_object()
        if board.owner != request.user:
            raise PermissionDenied("A'zoni faqat doska egasi qo'sha oladi.")
        serializer = AddMemberSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = get_object_or_404(User, username=serializer.validated_data["username"])
        board.members.add(user)
        return Response(
            {"detail": f"{user.username} doskaga qo'shildi."},
            status=status.HTTP_200_OK,
        )


class ColumnViewSet(viewsets.ModelViewSet):
    serializer_class = ColumnSerializer

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Column.objects.none()

        return Column.objects.filter(board__in=accessible_boards(self.request.user))

    def perform_create(self, serializer):
        board = serializer.validated_data["board"]
        last_position = Column.objects.filter(board=board).aggregate(
            max_position=Max("position")
        )["max_position"]
        position = 0 if last_position is None else last_position + 1
        serializer.save(position=position)


class TaskPagination(PageNumberPagination):
    page_size = 20


class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer
    pagination_class = TaskPagination
    filter_backends = [DjangoFilterBackend, SearchFilter]
    filterset_fields = ["column", "assignee"]
    search_fields = ["title", "description"]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Task.objects.none()

        return Task.objects.filter(column__board__in=accessible_boards(self.request.user))

    def perform_create(self, serializer):
        column = serializer.validated_data["column"]
        last_position = Task.objects.filter(column=column).aggregate(
            max_position=Max("position")
        )["max_position"]
        position = 0 if last_position is None else last_position + 1
        serializer.save(position=position)

    @extend_schema(request=MoveSerializer, responses=TaskSerializer)
    @action(detail=True, methods=["post"])
    def move(self, request, pk=None):
        task = self.get_object()
        serializer = MoveSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        new_column_id = serializer.validated_data["column"]
        new_position = serializer.validated_data["position"]

        try:
            new_column = Column.objects.get(
                pk=new_column_id,
                board__in=accessible_boards(request.user),
            )
        except Column.DoesNotExist:
            raise ValidationError({"column": "Bunday ustun topilmadi yoki sizga tegishli emas."})

        if task.assignee_id:
            if not new_column.board.members.filter(
                pk=task.assignee_id
            ).exists():
                raise ValidationError({
                    "assignee": "Foydalanuvchi yangi doska a'zosi emas."
                })

        old_column = task.column

        with transaction.atomic():
            siblings = list(
                Task.objects.select_for_update()
                .filter(column=new_column)
                .exclude(pk=task.pk)
                .order_by("position")
            )
            new_position = min(new_position, len(siblings))
            siblings.insert(new_position, task)

            for index, item in enumerate(siblings):
                item.column = new_column
                item.position = index
            Task.objects.bulk_update(siblings, ["column", "position"])

            if old_column != new_column:
                remaining = list(Task.objects.filter(column=old_column).order_by("position"))
                for index, item in enumerate(remaining):
                    item.position = index
                Task.objects.bulk_update(remaining, ["position"])

        task.refresh_from_db()
        return Response(TaskSerializer(task, context={"request": request}).data)


class CommentViewSet(viewsets.ModelViewSet):
    http_method_names = ["get", "post", "delete", "head", "options"]
    serializer_class = CommentSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ["task"]

    def get_queryset(self):
        if getattr(self, "swagger_fake_view", False):
            return Comment.objects.none()

        return Comment.objects.filter(task__column__board__in=accessible_boards(self.request.user))

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    def perform_destroy(self, instance):
        if instance.author != self.request.user:
            raise PermissionDenied("Faqat muallif o'chira oladi.")
        instance.delete()
