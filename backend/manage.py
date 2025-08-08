#!/usr/bin/env python
import os
import sys

def main():
    os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'e_service_portal.settings')
    try:
        from django.core.management import execute_from_command_line
        print("✅ Django management import succeeded.")
        execute_from_command_line(sys.argv)
    except Exception as exc:
        print("❌ An error occurred during Django startup:")
        import traceback
        traceback.print_exc()

if __name__ == '__main__':
    main()
