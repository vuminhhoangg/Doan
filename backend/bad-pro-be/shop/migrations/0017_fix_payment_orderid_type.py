from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [
        ("shop", "0016_fix_orderitem_orderid_type"),
    ]

    operations = [
        migrations.RunSQL(
            sql="""
            -- 1) Add temporary int column
            ALTER TABLE shop_payment ADD COLUMN order_id_int bigint;

            -- 2) Copy values if they are numeric strings
            UPDATE shop_payment
            SET order_id_int = (CASE WHEN order_id::text ~ '^[0-9]+$' THEN order_id::text::bigint ELSE NULL END);

            -- 3) Check for any non-convertible values
            DO $$
            BEGIN
              IF EXISTS (SELECT 1 FROM shop_payment WHERE order_id IS NOT NULL AND NOT (order_id::text ~ '^[0-9]+$')) THEN
                RAISE EXCEPTION 'Some order_id values in shop_payment cannot be cast to bigint. Run a manual check: SELECT id, order_id FROM shop_payment WHERE order_id IS NOT NULL AND NOT (order_id::text ~ ''^[0-9]+$'')';
              END IF;
            END$$;

            -- 4) Drop existing FK constraint referencing shop_order
            DO $$
            DECLARE
              fk_name TEXT;
            BEGIN
              SELECT conname INTO fk_name FROM pg_constraint
              WHERE conrelid = 'shop_payment'::regclass AND contype = 'f'
                AND pg_get_constraintdef(oid) LIKE '%REFERENCES shop_order(%';
              IF fk_name IS NOT NULL THEN
                EXECUTE format('ALTER TABLE shop_payment DROP CONSTRAINT %I', fk_name);
              END IF;
            END$$;

            -- 5) Replace column
            ALTER TABLE shop_payment DROP COLUMN order_id;
            ALTER TABLE shop_payment RENAME COLUMN order_id_int TO order_id;

            -- 6) Recreate FK constraint
            ALTER TABLE shop_payment ADD CONSTRAINT shop_payment_order_id_fkey FOREIGN KEY (order_id) REFERENCES shop_order (id) ON DELETE CASCADE;

            -- 7) Optional index
            CREATE INDEX IF NOT EXISTS shop_payment_order_id_idx ON shop_payment (order_id);
            """,
            reverse_sql="""
            ALTER TABLE shop_payment DROP CONSTRAINT IF EXISTS shop_payment_order_id_fkey;
            ALTER TABLE shop_payment ADD COLUMN order_id_uuid uuid;
            UPDATE shop_payment SET order_id_uuid = order_id::text::uuid;
            ALTER TABLE shop_payment DROP COLUMN order_id;
            ALTER TABLE shop_payment RENAME COLUMN order_id_uuid TO order_id;
            ALTER TABLE shop_payment ADD CONSTRAINT shop_payment_order_id_fkey FOREIGN KEY (order_id) REFERENCES shop_order (id) ON DELETE CASCADE;
            DROP INDEX IF EXISTS shop_payment_order_id_idx;
            """,
        ),
    ]
