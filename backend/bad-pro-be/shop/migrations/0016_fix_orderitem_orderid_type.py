from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [
        ("shop", "0015_alter_order_shipping_address_alter_orderitem_order"),
    ]

    operations = [
        migrations.RunSQL(
            sql="""
            -- 1) Create new temporary column of target type (bigint)
            ALTER TABLE shop_orderitem ADD COLUMN order_id_int bigint;

            -- 2) Copy/convert numeric values to the new column. If some order_id values are not numeric
            -- (e.g. actual UUIDs) this will leave order_id_int as NULL for those rows.
            UPDATE shop_orderitem
            SET order_id_int = (CASE WHEN order_id::text ~ '^[0-9]+$' THEN order_id::text::bigint ELSE NULL END);

            -- 3) If there are any rows that couldn't be converted, abort — list examples for manual fix.
            DO $$
            BEGIN
              IF EXISTS (SELECT 1 FROM shop_orderitem WHERE order_id IS NOT NULL AND NOT (order_id::text ~ '^[0-9]+$')) THEN
                RAISE EXCEPTION 'Some order_id values are not numeric and cannot be cast to bigint. Review them with: SELECT id, order_id FROM shop_orderitem WHERE order_id IS NOT NULL AND NOT (order_id::text ~ ''^[0-9]+$'')';
              END IF;
            END$$;

            -- 4) Drop existing FK constraint that references shop_order (if any)
            DO $$
            DECLARE
              fk_name TEXT;
            BEGIN
              SELECT conname INTO fk_name FROM pg_constraint
              WHERE conrelid = 'shop_orderitem'::regclass AND contype = 'f'
                AND pg_get_constraintdef(oid) LIKE '%REFERENCES shop_order(%';
              IF fk_name IS NOT NULL THEN
                EXECUTE format('ALTER TABLE shop_orderitem DROP CONSTRAINT %I', fk_name);
              END IF;
            END$$;

            -- 5) Drop old column, replace with the int column, and rename it back to order_id
            ALTER TABLE shop_orderitem DROP COLUMN order_id;
            ALTER TABLE shop_orderitem RENAME COLUMN order_id_int TO order_id;

            -- 6) Recreate FK constraint pointing to shop_order(id)
            ALTER TABLE shop_orderitem ADD CONSTRAINT shop_orderitem_order_id_fkey FOREIGN KEY (order_id) REFERENCES shop_order (id) ON DELETE CASCADE;

            -- Optionally create an index (if application relied on one)
            CREATE INDEX IF NOT EXISTS shop_orderitem_order_id_idx ON shop_orderitem (order_id);
            """,
            reverse_sql="""
            -- Reverse migration: attempt to convert back to uuid if possible
            ALTER TABLE shop_orderitem DROP CONSTRAINT IF EXISTS shop_orderitem_order_id_fkey;
            ALTER TABLE shop_orderitem ADD COLUMN order_id_uuid uuid;
            UPDATE shop_orderitem SET order_id_uuid = order_id::text::uuid;
            ALTER TABLE shop_orderitem DROP COLUMN order_id;
            ALTER TABLE shop_orderitem RENAME COLUMN order_id_uuid TO order_id;
            ALTER TABLE shop_orderitem ADD CONSTRAINT shop_orderitem_order_id_fkey FOREIGN KEY (order_id) REFERENCES shop_order (id) ON DELETE CASCADE;
            DROP INDEX IF EXISTS shop_orderitem_order_id_idx;
            """,
        ),
    ]
