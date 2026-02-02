from django.core.management.base import BaseCommand

from shop.models import Product
from shop.utils.qdrant_embeddings import (
    index_product,
    ensure_qdrant_collection,
    get_qdrant_stats,
)


class Command(BaseCommand):
    help = "Index all products in Qdrant for recommendation engine."

    def add_arguments(self, parser):
        parser.add_argument(
            "--batch-size",
            type=int,
            default=10,
            help="Batch size for processing products.",
        )
        parser.add_argument(
            "--clear",
            action="store_true",
            help="Clear all products from Qdrant before indexing.",
        )
        parser.add_argument(
            "--stats",
            action="store_true",
            help="Show Qdrant collection stats and exit.",
        )
        parser.add_argument(
            "--init",
            action="store_true",
            help="Initialize Qdrant collection if not exists.",
        )

    def handle(self, *args, **options):
        if options["init"]:
            ensure_qdrant_collection()
            self.stdout.write(self.style.SUCCESS("Qdrant collection initialized"))
            return

        if options["stats"]:
            stats = get_qdrant_stats()
            self.stdout.write(self.style.SUCCESS(f"Qdrant Stats: {stats}"))
            return

        if options["clear"]:
            from shop.utils.qdrant_embeddings import clear_collection

            clear_collection()
            self.stdout.write(self.style.SUCCESS("Cleared Qdrant collection"))

        batch_size = options["batch_size"]

        ensure_qdrant_collection()
        self.stdout.write("Indexing products in Qdrant...")

        products = Product.objects.select_related("brand", "category").all()
        total = products.count()

        if total == 0:
            self.stdout.write(self.style.WARNING("No products to index"))
            return

        processed = 0
        errors = 0

        for product in products:
            try:
                detail = product.get_detail_instance()
                suitable_for = ""
                if detail and hasattr(detail, "suitable_for"):
                    suitable_for = detail.suitable_for or ""

                product_data = {
                    "id": product.id,
                    "name": product.name,
                    "code": product.code,
                    "price": float(product.price),
                    "brand_name": (product.brand.name.lower() if product.brand else ""),
                    "category_name": (
                        product.category.name.lower() if product.category else ""
                    ),
                    "suitable_for": suitable_for,
                    "slug": product.slug,
                    "quantity": product.quantity,
                    "colors": product.colors,
                }

                index_product(product.id, product_data)
                processed += 1

                if processed % batch_size == 0:
                    self.stdout.write(f"Processed {processed}/{total} products...")

            except Exception as e:
                errors += 1
                self.stdout.write(
                    self.style.ERROR(
                        f"Error indexing product {product.id} ({product.name}): {str(e)}"
                    )
                )

        self.stdout.write(
            self.style.SUCCESS(
                f"Successfully indexed {processed}/{total} products! (Errors: {errors})"
            )
        )

        stats = get_qdrant_stats()
        self.stdout.write(self.style.SUCCESS(f"Final stats: {stats}"))
