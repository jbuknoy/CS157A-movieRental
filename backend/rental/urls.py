from django.urls import path
from . import views

urlpatterns = [
    path("auth/session/", views.session),
    path("auth/login/", views.login),
    path("auth/register/", views.register),
    path("auth/logout/", views.logout),
    path("movies/", views.movies),
    path("movies/<int:movie_id>/", views.movie_detail),
    path("movies/<int:movie_id>/reviews/", views.reviews),
    path("rentals/", views.rentals),
    path("rentals/<int:rental_id>/return/", views.return_rental),
    path("fees/", views.fees),
    path("fees/<int:fee_id>/pay/", views.payment),
    path("staff/members/", views.members),
    path("staff/members/<int:member_id>/", views.member_detail),
    path("staff/accounts/", views.staff_list),
    path("staff/rentals/", views.staff_rentals),
]
