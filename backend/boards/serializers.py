from rest_framework import serializers
from .models import Board, Column, Task, Comment
from .utils import accessible_boards


class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = [
            "id", "column", "title", "description",
            "assignee", "due_date", "position", "created_at",
        ]
        read_only_fields = ["id", "position", "created_at"]

    def validate_column(self, column):
        user = self.context["request"].user
        if not accessible_boards(user).filter(pk=column.board_id).exists():
            raise serializers.ValidationError("Bu ustun sizga tegishli emas.")
        return column
    def validate(self, attrs):
        column = attrs.get(
            "column",
            getattr(self.instance, "column", None)
        )

        assignee = attrs.get(
            "assignee",
            getattr(self.instance, "assignee", None)
        )

        if column and assignee:
            if not column.board.members.filter(
                pk=assignee.pk
            ).exists():
                raise serializers.ValidationError({
                    "assignee": "Bu foydalanuvchi doska a'zosi emas."
                })

        return attrs



class ColumnSerializer(serializers.ModelSerializer):
    class Meta:
        model = Column
        fields = ["id", "board", "title", "position"]
        read_only_fields = ["id", "position"]

    def validate_board(self, board):
        user = self.context["request"].user
        if not accessible_boards(user).filter(pk=board.pk).exists():
            raise serializers.ValidationError("Bu doska sizga tegishli emas.")
        return board

class BoardSerializer(serializers.ModelSerializer):
    owner = serializers.CharField(source="owner.username", read_only=True)

    class Meta:
        model = Board
        fields = ["id", "title", "owner", "created_at"]
        read_only_fields = ["id", "created_at"]


class ColumnDetailSerializer(serializers.ModelSerializer):
    tasks = TaskSerializer(many=True, read_only=True)

    class Meta:
        model = Column
        fields = ["id", "title", "position", "tasks"]


class BoardDetailSerializer(BoardSerializer):
    members = serializers.SlugRelatedField(many=True, read_only=True, slug_field="username")
    columns = ColumnDetailSerializer(many=True, read_only=True)

    class Meta(BoardSerializer.Meta):
        fields = BoardSerializer.Meta.fields + ["members", "columns"]
class CommentSerializer(serializers.ModelSerializer):
    author = serializers.CharField(
        source="author.username",
        read_only=True
    )

    class Meta:
        model = Comment
        fields = ["id", "task", "author", "text", "created_at"]
        read_only_fields = ["id", "created_at"]

    def validate_task(self, task):
        user = self.context["request"].user

        if not accessible_boards(user).filter(
            pk=task.column.board_id
        ).exists():
            raise serializers.ValidationError(
                "Bu vazifaga komment yozish huquqingiz yo'q."
            )

        return task


class MoveSerializer(serializers.Serializer):
    column = serializers.IntegerField()
    position = serializers.IntegerField(min_value=0)


class AddMemberSerializer(serializers.Serializer):
    username = serializers.CharField()
