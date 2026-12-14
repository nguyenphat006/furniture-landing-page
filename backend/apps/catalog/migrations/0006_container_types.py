"""2026-11-11: loại container 20GP/40GP đổi thành 20DC/40DC, thêm 45HC (giữ số đã nhập)."""

from typing import Any

from django.db import migrations, models

RENAMES = {"loading_20gp": "loading_20dc", "loading_40gp": "loading_40dc"}


def _rename(data: Any, renames: dict[str, str]) -> Any:
    if isinstance(data, dict):
        return {renames.get(k, k): _rename(v, renames) for k, v in data.items()}
    if isinstance(data, list):
        return [_rename(v, renames) for v in data]
    return data


def _revisions(apps: Any, renames: dict[str, str]) -> None:
    """Bản lưu (revision) của sản phẩm giữ trường theo tên cũ: đổi theo để không mất số khi mở bản nháp."""
    Revision = apps.get_model("wagtailcore", "Revision")
    ContentType = apps.get_model("contenttypes", "ContentType")
    ct = ContentType.objects.filter(app_label="catalog", model="product").first()
    if ct is None:
        return
    for rev in Revision.objects.filter(base_content_type=ct).iterator():
        content = _rename(rev.content, renames)
        if content != rev.content:
            rev.content = content
            rev.save(update_fields=["content"])


def forwards(apps: Any, schema_editor: Any) -> None:
    _revisions(apps, RENAMES)


def backwards(apps: Any, schema_editor: Any) -> None:
    _revisions(apps, {v: k for k, v in RENAMES.items()})


def _field(label: str) -> models.PositiveIntegerField:
    return models.PositiveIntegerField(blank=True, null=True, verbose_name=label)


class Migration(migrations.Migration):
    dependencies = [
        ("catalog", "0005_category_description"),
        ("wagtailcore", "0001_initial"),
        ("contenttypes", "0002_remove_content_type_name"),
    ]

    operations = [
        migrations.RunPython(forwards, backwards),
        *(
            op
            for model in ("product", "setitem")
            for op in (
                migrations.RenameField(model, "loading_20gp", "loading_20dc"),
                migrations.RenameField(model, "loading_40gp", "loading_40dc"),
                migrations.AlterField(model, "loading_20dc", _field("số lượng / 20DC")),
                migrations.AlterField(model, "loading_40dc", _field("số lượng / 40DC")),
                migrations.AlterField(model, "loading_40hc", _field("số lượng / 40HC")),
                migrations.AddField(model, "loading_45hc", _field("số lượng / 45HC")),
            )
        ),
    ]
