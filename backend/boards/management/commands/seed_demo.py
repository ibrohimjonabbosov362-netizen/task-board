from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.db import transaction
from boards.models import Board, Column, Task, Comment

User = get_user_model()


class Command(BaseCommand):
    help = "Lokal demo ma'lumotlarini yaratish"

    @transaction.atomic
    def handle(self, *args, **options):
        user, created = User.objects.get_or_create(
            username="taskboard_demo",
            defaults={"email": "demo@example.com"}
        )

        if created:
            user.set_password("DemoLocal2026!")
            user.save()

        board, _ = Board.objects.get_or_create(
            title="Demo Task Board",
            owner=user
        )

        board.members.add(user)

        columns = [
            ("Qilinadi", [
                "Frontend dizaynini tayyorlash",
                "Login sahifasini yaratish",
                "Dashboard yaratish"
            ]),
            ("Jarayonda", [
                "API bilan integratsiya",
                "Drag and Drop funksiyasi"
            ]),
            ("Tugadi", [
                "Backend yaratish",
                "JWT autentifikatsiyasi",
                "Swagger dokumentatsiyasi"
            ])
        ]

        for position, (title, tasks) in enumerate(columns):
            column, _ = Column.objects.get_or_create(
                board=board,
                title=title,
                defaults={"position": position}
            )

            for index, task_title in enumerate(tasks):
                task, _ = Task.objects.get_or_create(
                    column=column,
                    title=task_title,
                    defaults={
                        "description": "Demo vazifa",
                        "position": index,
                        "assignee": user
                    }
                )

                Comment.objects.get_or_create(
                    task=task,
                    author=user,
                    text="Demo izoh"
                )

        self.stdout.write(
            self.style.SUCCESS("DEMO MUVAFFAQIYATLI YARATILDI!")
        )

        self.stdout.write("Username: taskboard_demo")
        self.stdout.write(f"Board ID: {board.id}")
        self.stdout.write("Columns: 3")
        self.stdout.write("Demo tasks: 8")
