from django.contrib import admin

from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Faculty, Department, Subject, Material, MaterialRating, Grade

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Extra', {'fields': ('full_name', 'faculty', 'department', 'subjects')}),
    )

admin.site.register(Faculty)
admin.site.register(Department)
admin.site.register(Subject)
admin.site.register(Material)
admin.site.register(MaterialRating)
admin.site.register(Grade)
