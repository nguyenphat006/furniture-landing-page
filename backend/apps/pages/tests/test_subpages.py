"""Trang con quản trong CMS (2026-11-11): Về chúng tôi, Năng lực, Liên hệ, Sản phẩm, Vật liệu..."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, urlparse

import pytest
from django.test import Client, RequestFactory, override_settings
from rest_framework.test import APIClient
from wagtail.models import Locale

from apps.pages.models import AboutPage, CapabilitiesPage, ContactPage, HomePage, ProductsPage
from apps.pages.services import import_pages

from .test_pages import assets  # noqa: F401 - fixture dùng chung

pytestmark = pytest.mark.django_db

FIXTURE = Path(__file__).resolve().parents[1] / "fixtures" / "pages.json"
KEYS = ["about", "capabilities", "contact", "products", "materials", "news"]


def _data() -> dict[str, Any]:
    data: dict[str, Any] = json.loads(FIXTURE.read_text("utf-8"))
    return data


@pytest.fixture
def imported(assets: Path) -> None:  # noqa: F811
    result = import_pages(_data(), assets_dir=assets)
    assert result.created[-6:] == KEYS


def _get(client: APIClient, key: str, **params: Any) -> Any:
    res = client.get(f"/api/v1/pages/{key}", params)
    assert res.status_code == 200, res.content
    return res.json()


@pytest.mark.usefixtures("imported")
def test_subpages_api_both_languages(api_client: APIClient) -> None:
    about_vi = _get(api_client, "about")
    about_en = _get(api_client, "about", locale="en")
    assert (about_vi["title"], about_en["title"]) == ("Về BINH BFC", "About BINH BFC")
    assert about_en["is_fallback"] is False
    assert about_vi["lede"].startswith("Nhà sản xuất")
    assert [b["type"] for b in about_vi["body"]] == [
        "banner",
        "story",
        "history",
        "feature",
        "feature",
    ]
    story = about_en["body"][1]["value"]
    assert story["title"] == "Our story"
    assert story["paragraphs"]
    assert all(isinstance(p, str) for p in story["paragraphs"])
    assert story["facts"][0].keys() == {"label", "value"}
    history = about_en["body"][2]["value"]
    assert history["items"][0].keys() == {"year", "title", "desc", "image"}
    export = about_vi["body"][4]["value"]
    assert (export["image_side"], export["button_target"]) == ("right", "capabilities")
    # Ảnh không có trong thư mục giả của test = null
    assert about_vi["body"][0]["value"]["image"] is None

    contact = _get(api_client, "contact", locale="en")
    assert contact["visit"] == {
        "kicker": "Factory visit",
        "body": "We welcome factory tours, audits and inspections by appointment.",
        "button_label": "Book a factory visit",
    }
    assert contact["body"] == []
    # Trang khác không có ô thăm nhà máy
    assert _get(api_client, "about")["visit"] is None

    # Section dùng chung CTA được thay bằng block bên trong
    products = _get(api_client, "products")
    assert [b["type"] for b in products["body"]] == ["cta"]
    for key in ("materials", "news"):
        page = _get(api_client, key, locale="en")
        assert page["title"]
        assert page["lede"]
        assert page["body"] == []


@pytest.mark.usefixtures("imported")
def test_subpage_import_skips_then_force_updates(assets: Path) -> None:  # noqa: F811
    again = import_pages(_data(), assets_dir=assets)
    assert again.skipped[-6:] == KEYS

    data = _data()
    data["subpages"]["contact"]["vi"]["visit"]["body"] = "Hẹn trước một tuần."
    data["subpages"]["contact"]["en"]["visit"]["body"] = "Book a week ahead."
    assert import_pages(data, assets_dir=assets, force=True).created[-6:] == KEYS
    en = ContactPage.objects.get(locale__language_code="en")
    assert en.visit_body == "Book a week ahead."
    assert ContactPage.objects.count() == 2
    # Trang con nằm dưới Trang chủ cùng ngôn ngữ
    home = HomePage.objects.get(locale=Locale.get_default())
    assert AboutPage.objects.get(locale=home.locale).get_parent().pk == home.pk


@pytest.mark.usefixtures("imported")
def test_untranslated_subpage_falls_back(api_client: APIClient) -> None:
    ProductsPage.objects.get(locale__language_code="en").unpublish()
    en = _get(api_client, "products", locale="en")
    assert en["is_fallback"] is True
    assert en["title"] == "Sản phẩm"


@pytest.mark.usefixtures("imported")
@override_settings(FRONTEND_URL="http://front.test", CMS_SHARED_SECRET="s")
def test_subpage_preview_goes_to_frontend_path() -> None:
    page = AboutPage.objects.get(locale__language_code="en")
    page.lede = "Bản nháp"
    res = page.serve_preview(RequestFactory().get("/admin/"), "")
    assert res.status_code == 302
    query = parse_qs(urlparse(res["Location"]).query)
    assert query["path"] == ["/en/about"]


@pytest.mark.usefixtures("imported")
def test_subpage_admin_renders(admin_client: Client) -> None:
    for model in (AboutPage, CapabilitiesPage, ContactPage, ProductsPage):
        for page in model.objects.all():
            assert admin_client.get(f"/admin/pages/{page.pk}/edit/").status_code == 200
    home = HomePage.objects.get(locale=Locale.get_default())
    assert admin_client.get(f"/admin/pages/{home.pk}/").status_code == 200


@pytest.mark.usefixtures("imported")
def test_capabilities_api(api_client: APIClient, assets: Path) -> None:  # noqa: F811
    vi = _get(api_client, "capabilities")
    en = _get(api_client, "capabilities", locale="en")
    assert en["is_fallback"] is False
    # FAQ là Section dùng chung, được thay bằng block bên trong
    assert [b["type"] for b in vi["body"]] == [
        "capacity",
        "workshops",
        "surface",
        "quality",
        "certifications",
        "oem",
        "faq",
    ]
    capacity = en["body"][0]["value"]["items"]
    assert capacity[0]["since_year"] == 2010
    assert capacity[0]["value"] == "+"
    assert capacity[1]["value"] == "28,000 m²"
    workshop = en["body"][1]["value"]["items"][0]
    assert workshop["name"] == "Woodworking"
    assert workshop["ops"]
    # Ảnh không có trong thư mục giả của test bị bỏ khỏi danh sách
    assert workshop["images"] == []
    surface = vi["body"][2]["value"]
    assert len(surface["stages"]) == 6
    assert surface["image"] is None
    quality = en["body"][3]["value"]
    assert len(quality["chips"]) == 2
    assert quality["items"][0].keys() == {"name", "desc", "image"}
    assert en["body"][4]["value"].keys() == {"kicker", "title"}
    oem = en["body"][5]["value"]
    owners = [st["owner"] for ph in oem["phases"] for st in ph["steps"]]
    assert owners == ["you", "bfc", "bfc", "you", "bfc", "bfc"]


def test_nested_import_keeps_images(assets: Path) -> None:  # noqa: F811
    from apps.pages.services import _nested

    refs = {"/Assets/hero-1.png": 7}
    out = _nested(
        {"items": [{"images": ["/Assets/hero-1.png", "/Assets/none.png"], "ops": ["a"]}]},
        ("items", "items.ops", "items.images*"),
        lambda ref: refs.get(ref or ""),
    )
    item = out["items"][0]["value"]
    assert [i["value"] for i in item["images"]] == [7]
    assert [i["value"] for i in item["ops"]] == ["a"]
