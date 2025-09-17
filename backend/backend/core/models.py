from django.db import models
from django.contrib.auth.models import AbstractUser
from django.db.models import Avg, Count
from decimal import Decimal
import os

def material_upload_to(instance, filename):
    # media/materials/[year]/[month]/[filename]
    return os.path.join('materials', instance.uploader.username, filename)

class Faculty(models.Model):
    name = models.CharField(max_length = 200)
    created_at = models.DateTimeField(auto_now_add=True)
    def __str__(self):
        return self.name
    
class Department(models.Model):
    name = models.CharField(max_length=200)
    faculty = models.ForeignKey(Faculty, on_delete=models.CASCADE, related_name='departments')
    def __str__(self):
        return f"{self.name} ({self.faculty.name})"
    

class Subject(models.Model):
    name = models.CharField(max_length=200)
    department = models.ForeignKey(Department, on_delete=models.CASCADE, related_name='subjects')
    ects = models.DecimalField(max_digits=6, decimal_places=2)
    semester = models.PositiveIntegerField(null=True, blank=True)
    def __str__(self):
        return f"{self.name} - {self.department.name}"

    
class User(AbstractUser):
    full_name = models.CharField(max_length=255, blank=True)
    faculty = models.ForeignKey(Faculty, null=True, blank=True, on_delete=models.SET_NULL, related_name='students')
    department = models.ForeignKey(Department, null=True, blank=True, on_delete=models.SET_NULL, related_name='students')
    subjects = models.ManyToManyField(Subject, blank=True, related_name='students')

    def calc_gpa(self): # provjeri da li ovo radi kako treba
        grades = self.grades.select_related('subject').all()
        total_weighted = Decimal('0')
        total_ects = Decimal('0')
        for g in grades:
            if g.subject and g.subject.ects:
                total_weighted += Decimal(str(g.grade)) * Decimal(str(g.subject.ects))
                total_ects += Decimal(str(g.subject.ects))
        if total_ects == 0:
            return None
        return ((total_weighted / total_ects).quantize(Decimal('0.01')))
    def __str__(self):
        return self.username

class Material(models.Model):
    uploader = models.ForeignKey(User, on_delete=models.CASCADE, related_name='materials')
    subject = models.ForeignKey(Subject, null=True, on_delete=models.SET_NULL, related_name='materials')
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)
    file = models.FileField(upload_to=material_upload_to)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    average_rating = models.DecimalField(max_digits=4, decimal_places=2, default=Decimal('0.00'))
    rating_count = models.PositiveIntegerField(default=0)

    def __str__(self):
        return f"{self.title} ({self.subject})"

    def update_rating(self):
        agg = self.ratings.aggregate(avg=Avg('score'), count=Count('id'))
        avg = Decimal(str(agg['avg'] or 0)).quantize(Decimal('0.01'))
        cnt = agg['count'] or 0

        self.average_rating = avg
        self.rating_count = cnt
        self.save(update_fields=['average_rating', 'rating_count'])

    
class MaterialRating(models.Model):
    SCORE_CHOICES = [(i, 1) for i in range (1, 6)] 
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='ratings')
    material = models.ForeignKey(Material, on_delete=models.CASCADE, related_name='ratings')
    score = models.PositiveSmallIntegerField(choices=SCORE_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('user', 'material')

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        self.material.update_rating()

    def delete(self, *args, **kwargs):
        material = self.material
        super().delete(*args, **kwargs)
        material.update_rating()

class Grade(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='grades')
    subject = models.ForeignKey(Subject, on_delete=models.CASCADE, related_name='grades')
    grade = models.DecimalField(max_digits=5, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'subject')