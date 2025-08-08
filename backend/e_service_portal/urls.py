from django.contrib import admin
from django.urls import path, include
from django.http import HttpResponse

from core.views import MyTokenView, TechnicianRegistrationView

def home(request):
    return HttpResponse("🎉 Django backend is working with auth!")

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', home),

    # ✅ Custom override before Djoser
    path('auth/jwt/create/', MyTokenView.as_view(), name='jwt-create'),

    # ✅ Djoser routes
    path('auth/', include('djoser.urls')),
    path('auth/', include('djoser.urls.jwt')),

    # ✅ API routes
    path('api/', include('core.urls')),  # ✅ ✅ ✅ Only once!
    path('api/register-technician/', TechnicianRegistrationView.as_view(), name='register-technician'),
]
