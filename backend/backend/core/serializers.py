from rest_framework import serializers
from .models import Faculty, Department, Subject, User, Material, MaterialRating, Grade
from rest_framework.validators import UniqueTogetherValidator

class FacultySerializer(serializers.ModelSerializer):
    class Meta:
        model = Faculty
        fields = '__all__'

class DepartmentSerializer(serializers.ModelSerializer):
    faculty = FacultySerializer(read_only=True)
    faculty_id = serializers.PrimaryKeyRelatedField(source='faculty', queryset=Faculty.objects.all(), write_only=True)
    class Meta:
        model = Department
        fields = ['id', 'name', 'faculty', 'faculty_id']

class SubjectSerializer(serializers.ModelSerializer):
    department = DepartmentSerializer(read_only=True)
    department_id = serializers.PrimaryKeyRelatedField(source='department', queryset=Department.objects.all(), write_only=True)
    class Meta:
        model = Subject
        fields = ['id', 'name', 'department', 'department_id', 'ects']

class UserSerializer(serializers.ModelSerializer):
    subjects = SubjectSerializer(many=True, read_only=True)
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'full_name', 'faculty', 'department', 'subjects']

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'full_name']

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user

class MaterialSerializer(serializers.ModelSerializer):
    uploader = UserSerializer(read_only=True)
    average_rating = serializers.DecimalField(max_digits=4, decimal_places=2, read_only=True)
    rating_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Material
        fields = ['id','title','description','file','subject','uploader','created_at','updated_at','average_rating','rating_count']
        read_only_fields = ['uploader', 'average_rating', 'rating_count']

    def validate_file(self, value):
        max_size = 50 * 1024 * 1024
        if value.size > max_size:
            raise serializers.ValidationError("File too large ( > 50MB ).")
        ext = value.name.split('.')[-1].lower()
        allowed = {'pdf','png','jpg','jpeg','doc','docx','ppt','pptx', 'txt'}
        if ext not in allowed:
            raise serializers.ValidationError("Unsupported file type.")
        return value

class MaterialRatingSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    class Meta:
        model = MaterialRating
        fields = ['id','user','material','score','created_at']
        """validators = [
            UniqueTogetherValidator(queryset=MaterialRating.objects.all(), fields=['user','material'])
        ]"""

class GradeSerializer(serializers.ModelSerializer):
    subject = SubjectSerializer(read_only=True)
    subject_id = serializers.PrimaryKeyRelatedField(source='subject', queryset=Subject.objects.all(), write_only=True)
    class Meta:
        model = Grade
        fields = ['id','subject','subject_id','grade','created_at']
        validators = [
            UniqueTogetherValidator(queryset=Grade.objects.all(), fields=['user','subject'])
        ]