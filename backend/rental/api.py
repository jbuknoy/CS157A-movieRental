"""Small JSON/session boundary; business rules live in services.py."""
import json
from functools import wraps

from django.core.exceptions import ObjectDoesNotExist, ValidationError
from django.db import IntegrityError
from django.http import Http404, JsonResponse
from django.utils.crypto import constant_time_compare, salted_hmac

from .models import Member, Staff


class APIError(Exception):
    def __init__(self, message, status=400):
        self.message, self.status = message, status


def csrf_failure(request, reason=""):
    return JsonResponse({"error": "Security token expired. Refresh the page and try again."}, status=403)


def session_hash(account):
    return salted_hmac("rental.session", account.password_hash).hexdigest()


def current_account(request):
    role = request.session.get("role")
    model = {"member": Member, "staff": Staff}.get(role)
    account = model.objects.filter(pk=request.session.get("account_id"), is_active=True).first() if model else None
    if account and constant_time_compare(request.session.get("auth_hash", ""), session_hash(account)):
        return account
    request.session.flush()
    return None


def account_data(account):
    return {"id": account.pk, "first_name": account.first_name, "last_name": account.last_name,
            "email": account.email, "role": "staff" if isinstance(account, Staff) else "member",
            "is_active": account.is_active}


def endpoint(methods, role=None):
    def decorate(view):
        @wraps(view)
        def wrapped(request, *args, **kwargs):
            if request.method not in methods:
                response = JsonResponse({"error": "Method not allowed."}, status=405)
                response["Allow"] = ", ".join(methods)
                return response
            try:
                request.account = current_account(request)
                if role and not request.account:
                    raise APIError("Please sign in.", 401)
                if role in ("member", "staff") and request.session["role"] != role:
                    raise APIError("You do not have permission for this action.", 403)
                request.data = {}
                if request.method in ("POST", "PUT", "PATCH"):
                    if request.content_type != "application/json":
                        raise APIError("Expected application/json.", 415)
                    try:
                        request.data = json.loads(request.body or b"{}")
                    except (ValueError, UnicodeDecodeError):
                        raise APIError("Invalid JSON.")
                    if not isinstance(request.data, dict):
                        raise APIError("Expected a JSON object.")
                result = view(request, *args, **kwargs)
                response = result if isinstance(result, JsonResponse) else JsonResponse(result, safe=False)
            except APIError as exc:
                response = JsonResponse({"error": exc.message}, status=exc.status)
            except ValidationError as exc:
                response = JsonResponse({"error": " ".join(exc.messages)}, status=400)
            except (ObjectDoesNotExist, Http404):
                response = JsonResponse({"error": "Record not found."}, status=404)
            except IntegrityError:
                response = JsonResponse({"error": "This change conflicts with an existing record or its history."}, status=409)
            response["Cache-Control"] = "no-store"
            return response
        return wrapped
    return decorate
