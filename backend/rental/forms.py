from decimal import Decimal
from django import forms
from django.contrib.auth.password_validation import validate_password

from .api import APIError
from .models import Member, Movie


def clean(form_class, data, **kwargs):
    form = form_class(data, **kwargs)
    if not form.is_valid():
        raise APIError(" ".join(f"{field}: {', '.join(errors)}" for field, errors in form.errors.items()))
    return form


class LoginForm(forms.Form):
    email = forms.EmailField(max_length=254)
    password = forms.CharField(max_length=128, strip=False)
    role = forms.ChoiceField(choices=[("member", "Member"), ("staff", "Staff")])


class MemberForm(forms.ModelForm):
    password = forms.CharField(min_length=10, max_length=128, strip=False, required=False)

    class Meta:
        model = Member
        fields = ["first_name", "last_name", "email"]

    def clean_email(self):
        return self.cleaned_data["email"].lower()

    def clean(self):
        data = super().clean()
        password = data.get("password")
        if not self.instance.pk and not password:
            self.add_error("password", "A password is required.")
        if password:
            account = Member(**{key: data.get(key, "") for key in self.Meta.fields})
            validate_password(password, account)
        return data


class MovieForm(forms.ModelForm):
    rental_days = forms.IntegerField(min_value=1, max_value=365, required=False)

    def clean_rental_days(self):
        return self.cleaned_data.get("rental_days") or self.instance.rental_days

    class Meta:
        model = Movie
        fields = ["movie_title", "description", "director", "lead_actor", "release_year", "rental_price", "copies_available", "rental_days"]


class RentalForm(forms.Form):
    movie_id = forms.IntegerField(min_value=1)


class ReviewForm(forms.Form):
    review_text = forms.CharField(required=False, max_length=2000)
    rating = forms.DecimalField(min_value=1, max_value=10, max_digits=3, decimal_places=1)


class PaymentForm(forms.Form):
    amount = forms.DecimalField(min_value=Decimal("0.01"), max_value=Decimal("99999999.99"), max_digits=10, decimal_places=2)
