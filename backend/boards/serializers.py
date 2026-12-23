from rest_framework import serializers
from .models import Board, Column, Task, Comment
class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = [
            "id", "column", "title", "description",
            "assignee", "due_date", "position", "created_at",
        ]
        read_only_fields = ["id", "position", "created_at"]

class ColumnSerializer(serializers.ModelSerializer):
    class Meta:
        model = Column
        fields = ["id", "board", "title", "position"]
        read_only_fields = ["id", "position"]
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
