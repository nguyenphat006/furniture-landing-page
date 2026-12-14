"""2026-11-11: mô tả sản phẩm xếp từ khối như bài tin tức (StreamField `body` thay rich text `description`).

Mô tả cũ (kể cả trong các bản lưu) chuyển thành một khối Đoạn văn, nên không mất chữ đã nhập.
"""

import json
import uuid
from typing import Any

import wagtail.fields
from django.db import migrations

import apps.news.blocks


def _paragraph(html: str) -> list[dict[str, str]]:
    return [{"type": "paragraph", "value": html, "id": str(uuid.uuid4())}] if html else []


def _paragraph_html(raw: Any) -> str:
    """Ngược lại: gộp các khối Đoạn văn về HTML (bỏ khối khác)."""
    if isinstance(raw, str):
        raw = json.loads(raw or "[]")
    return "".join(b["value"] for b in raw or [] if b.get("type") == "paragraph")


def _revisions(apps: Any, convert: Any) -> None:
    Revision = apps.get_model("wagtailcore", "Revision")
    ContentType = apps.get_model("contenttypes", "ContentType")
    ct = ContentType.objects.filter(app_label="catalog", model="product").first()
    if ct is None:
        return
    for rev in Revision.objects.filter(base_content_type=ct).iterator():
        content = convert(dict(rev.content))
        if content is not None:
            rev.content = content
            rev.save(update_fields=["content"])


def forwards(apps: Any, schema_editor: Any) -> None:
    Product = apps.get_model("catalog", "Product")
    for product in Product.objects.exclude(description=""):
        product.body = _paragraph(product.description)
        product.save(update_fields=["body"])

    def convert(content: dict[str, Any]) -> dict[str, Any] | None:
        if "description" not in content:
            return None
        content["body"] = json.dumps(_paragraph(content.pop("description") or ""))
        return content

    _revisions(apps, convert)


def backwards(apps: Any, schema_editor: Any) -> None:
    Product = apps.get_model("catalog", "Product")
    for product in Product.objects.all():
        product.description = _paragraph_html(product.body.raw_data if product.body else [])
        product.save(update_fields=["description"])

    def convert(content: dict[str, Any]) -> dict[str, Any] | None:
        if "body" not in content:
            return None
        content["description"] = _paragraph_html(content.pop("body"))
        return content

    _revisions(apps, convert)


class Migration(migrations.Migration):
    dependencies = [
        ("catalog", "0006_container_types"),
        ("wagtailcore", "0001_initial"),
        ("contenttypes", "0002_remove_content_type_name"),
    ]

    operations = [
        migrations.AddField(
            model_name="product",
            name="body",
            field=wagtail.fields.StreamField(
                apps.news.blocks.news_blocks(),
                blank=True,
                verbose_name="mô tả",
                help_text=(
                    "Tab Mô tả trên web, xếp từ các khối như bài tin tức: đoạn văn, ảnh, gallery, "
                    "video, ảnh + chữ, trích dẫn, bảng, nút, tệp. Để trống thì web dùng đoạn giới "
                    "thiệu OEM chung."
                ),
            ),
        ),
        migrations.RunPython(forwards, backwards),
        migrations.RemoveField(model_name="product", name="description"),
    ]
