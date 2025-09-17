from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    FacultyViewSet, DepartmentViewSet, SubjectViewSet,
    GradeViewSet, RegisterView, MaterialViewSet, RatingViewSet, UserViewSet
)

router = DefaultRouter()
router.register("users", UserViewSet)
router.register("faculties", FacultyViewSet)
router.register("departments", DepartmentViewSet)
router.register("subjects", SubjectViewSet)
router.register("materials", MaterialViewSet)
router.register("ratings", RatingViewSet)
router.register("grades", GradeViewSet)

urlpatterns = [
    path("", include(router.urls)),
    path("auth/register/", RegisterView.as_view(), name="register"),
]
