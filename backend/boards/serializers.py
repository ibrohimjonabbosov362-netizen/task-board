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
