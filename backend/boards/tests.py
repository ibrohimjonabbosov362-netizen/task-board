from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework.test import APITestCase

from .models import Board, Column, Comment, Task

User = get_user_model()


class BoardAPITests(APITestCase):
    def setUp(self):
        self.alice = User.objects.create_user("alice", "a@example.com", "parol12345")
        self.bob = User.objects.create_user("bob", "b@example.com", "parol12345")
        self.client.force_authenticate(self.alice)
        res = self.client.post(reverse("board-list"), {"title": "Test"}, format="json")
        self.board = Board.objects.get(pk=res.data["id"])

    def test_create_board_has_three_columns(self):
        self.assertEqual(self.board.columns.count(), 3)

    def test_other_user_cannot_see_board(self):
        self.client.force_authenticate(self.bob)
        res = self.client.get(reverse("board-detail", args=[self.board.id]))
        self.assertEqual(res.status_code, 404)

    def test_unauthenticated_request_gets_401(self):
        self.client.force_authenticate(None)
        res = self.client.get(reverse("board-list"))
        self.assertEqual(res.status_code, 401)


class TaskAndCommentTests(APITestCase):
    def setUp(self):
        self.alice = User.objects.create_user("alice", "a@example.com", "parol12345")
        self.bob = User.objects.create_user("bob", "b@example.com", "parol12345")
        self.client.force_authenticate(self.alice)
        res = self.client.post(reverse("board-list"), {"title": "Test"}, format="json")
        self.board = Board.objects.get(pk=res.data["id"])
        self.columns = list(self.board.columns.order_by("position"))

    def test_move_task_to_other_column(self):
        task = Task.objects.create(column=self.columns[0], title="A", position=0)
        res = self.client.post(
            reverse("task-move", args=[task.id]),
            {"column": self.columns[1].id, "position": 0},
            format="json",
        )
        self.assertEqual(res.status_code, 200)
        task.refresh_from_db()
        self.assertEqual(task.column, self.columns[1])

    def test_move_to_top_reorders_positions(self):
        t0 = Task.objects.create(column=self.columns[0], title="0", position=0)
        t1 = Task.objects.create(column=self.columns[0], title="1", position=1)
        t2 = Task.objects.create(column=self.columns[0], title="2", position=2)
        self.client.post(
            reverse("task-move", args=[t2.id]),
            {"column": self.columns[0].id, "position": 0},
            format="json",
        )
        for task in (t0, t1, t2):
            task.refresh_from_db()
        self.assertEqual(t2.position, 0)
        self.assertEqual(t0.position, 1)
        self.assertEqual(t1.position, 2)

    def test_user_cannot_create_task_in_foreign_column(self):
        self.client.force_authenticate(self.bob)
        res = self.client.post(
            reverse("task-list"),
            {"column": self.columns[0].id, "title": "Begona"},
            format="json",
        )
        self.assertEqual(res.status_code, 400)

    def test_only_author_can_delete_comment(self):
        self.board.members.add(self.bob)
        task = Task.objects.create(column=self.columns[0], title="A", position=0)
        comment = Comment.objects.create(task=task, author=self.alice, text="Salom")
        self.client.force_authenticate(self.bob)
        res = self.client.delete(reverse("comment-detail", args=[comment.id]))
        self.assertEqual(res.status_code, 403)

    def test_outsider_cannot_create_column(self):
        self.client.force_authenticate(self.bob)
        res = self.client.post(
            reverse("column-list"),
            {"board": self.board.id, "title": "Begona"},
            format="json",
        )
        self.assertEqual(res.status_code, 400)

    def test_outsider_cannot_create_comment(self):
        task = Task.objects.create(
            column=self.columns[0], title="Test"
        )
        self.client.force_authenticate(self.bob)
        res = self.client.post(
            reverse("comment-list"),
            {"task": task.id, "text": "Begona komment"},
            format="json",
        )
        self.assertEqual(res.status_code, 400)

    def test_cannot_assign_outsider(self):
        self.client.force_authenticate(self.alice)
        res = self.client.post(
            reverse("task-list"),
            {
                "column": self.columns[0].id,
                "title": "Test",
                "assignee": self.bob.id,
            },
            format="json",
        )
        self.assertEqual(res.status_code, 400)

    def test_comment_update_disabled(self):
        self.board.members.add(self.bob)
        task = Task.objects.create(
            column=self.columns[0], title="Test"
        )
        comment = Comment.objects.create(
            task=task, author=self.alice, text="Salom"
        )
        self.client.force_authenticate(self.bob)
        res = self.client.patch(
            reverse("comment-detail", args=[comment.id]),
            {"text": "Ozgartirildi"},
            format="json",
        )
        self.assertEqual(res.status_code, 405)

    def test_task_position_after_delete(self):
        self.client.force_authenticate(self.alice)
        column = self.columns[0]

        Task.objects.create(
            column=column, title="A", position=0
        )
        middle = Task.objects.create(
            column=column, title="B", position=1
        )
        Task.objects.create(
            column=column, title="C", position=2
        )
        middle.delete()

        res = self.client.post(
            reverse("task-list"),
            {"column": column.id, "title": "D"},
            format="json",
        )
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["position"], 3)

    def test_move_to_foreign_column_denied(self):
        from boards.models import Board, Column

        self.client.force_authenticate(self.alice)

        foreign_board = Board.objects.create(
            title="Begona doska", owner=self.bob
        )
        foreign_column = Column.objects.create(
            board=foreign_board, title="Begona"
        )
        task = Task.objects.create(
            column=self.columns[0], title="Test"
        )

        res = self.client.post(
            reverse("task-move", args=[task.id]),
            {"column": foreign_column.id, "position": 0},
            format="json",
        )
        self.assertEqual(res.status_code, 400)
        task.refresh_from_db()
        self.assertEqual(task.column_id, self.columns[0].id)

    def test_move_with_invalid_assignee(self):
        from boards.models import Board, Column

        self.client.force_authenticate(self.alice)
        self.board.members.add(self.bob)

        second_board = Board.objects.create(
            title="Ikkinchi doska",
            owner=self.alice
        )
        second_board.members.add(self.alice)

        second_column = Column.objects.create(
            board=second_board,
            title="Yangi ustun"
        )

        task = Task.objects.create(
            column=self.columns[0],
            title="Test",
            assignee=self.bob
        )

        res = self.client.post(
            reverse("task-move", args=[task.id]),
            {
                "column": second_column.id,
                "position": 0
            },
            format="json"
        )

        self.assertEqual(res.status_code, 400)
        self.assertIn("assignee", res.data)

        task.refresh_from_db()
        self.assertEqual(
            task.column_id,
            self.columns[0].id
        )
