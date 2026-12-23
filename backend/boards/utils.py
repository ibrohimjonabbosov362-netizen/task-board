from django.db.models import Q

from .models import Board


def accessible_boards(user):
    return Board.objects.filter(Q(owner=user) | Q(members=user)).distinct()
