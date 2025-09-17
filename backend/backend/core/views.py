from django.shortcuts import render

from rest_framework import viewsets, permissions, status, generics
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from .models import Faculty, Department, Subject, Material, MaterialRating, Grade, User
from .serializers import (
    FacultySerializer, DepartmentSerializer, SubjectSerializer, MaterialSerializer,
    MaterialRatingSerializer, GradeSerializer, RegisterSerializer, UserSerializer
)

from rest_framework_simplejwt.tokens import RefreshToken
from django.shortcuts import get_object_or_404
from django.db import IntegrityError
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt

from django.http import JsonResponse

"""
def ping(request):
    return JsonResponse({"message": "pong"})
"""

class FacultyViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Faculty.objects.all()
    serializer_class = FacultySerializer

class DepartmentViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Department.objects.select_related('faculty').all()
    serializer_class = DepartmentSerializer
    filterset_fields = ['faculty']
    search_fields = ['name']

class SubjectViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Subject.objects.select_related('department').all()
    serializer_class = SubjectSerializer
    filterset_fields = ['department']
    search_fields = ['name']


class MaterialViewSet(viewsets.ModelViewSet):
    queryset = Material.objects.select_related('subject','uploader').all().prefetch_related('ratings')
    serializer_class = MaterialSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    parser_classes = (MultiPartParser, FormParser)
    filterset_fields = ['subject', 'uploader']
    search_fields = ['title', 'description']
    ordering_fields = ['created_at', 'average_rating', 'rating_count']

    def perform_create(self, serializer):
        serializer.save(uploader=self.request.user)

    def get_queryset(self):
        queryset = super().get_queryset()
        subject = self.request.query_params.get('subject')
        uploader = self.request.query_params.get('uploader')
        print(f"MaterialViewSet.get_queryset: subject={subject}, uploader={uploader}")
        print(f"Queryset count before filter: {queryset.count()}")
        if subject:
            queryset = queryset.filter(subject_id=subject)
        if uploader:
            queryset = queryset.filter(uploader_id=uploader)
        print(f"Queryset count after filter: {queryset.count()}")
        return queryset
        """
        qs = super().get_queryset()
        user = self.request.user
        if user.is_authenticated and not user.is_staff:
            return qs.filter(subject__in=user.subjects.all())
        return qs
        
        """

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def rate(self, request, pk=None):
        """POST /materials/{id}/rate/ - payload: {score: 1..5}"""
        material = self.get_object()
        score = int(request.data.get('score', 0))
        if score < 1 or score > 5:
            return Response({'detail':'score must be 1 to 5'}, status=status.HTTP_400_BAD_REQUEST)
        try:
            obj, created = MaterialRating.objects.update_or_create(
                user=request.user, material=material,
                defaults={'score': score}
            )
        except IntegrityError:
            return Response({'detail':'could not save rating'}, status=status.HTTP_400_BAD_REQUEST)
        return Response(MaterialRatingSerializer(obj).data, status=status.HTTP_200_OK)


@method_decorator(csrf_exempt, name='dispatch')
class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        data = {
            'user': UserSerializer(user).data,
            'refresh': str(refresh),
            'access': str(refresh.access_token)
        }
        return Response(data, status=status.HTTP_201_CREATED)

class GradeViewSet(viewsets.ModelViewSet):
    queryset = Grade.objects.all()
    serializer_class = GradeSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # samo svoje ocjene ili admin sve
        user = self.request.user
        if user.is_staff:
            return Grade.objects.select_related('subject','user').all()
        return Grade.objects.filter(user=user).select_related('subject')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    filterset_fields = ['faculty', 'department']

class RatingViewSet(viewsets.ModelViewSet):
    queryset = MaterialRating.objects.all()
    serializer_class = MaterialRatingSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def perform_create(self, serializer):
        print('perdomt create calld on user: ', self.request.user)
        serializer.save(user=self.request.user)

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def compute_gpa(request):
    gpa = request.user.compute_gpa()
    if gpa is None:
        return Response({'gpa': None, 'detail': 'No grades yet.'})
    return Response({'gpa': str(gpa)})
