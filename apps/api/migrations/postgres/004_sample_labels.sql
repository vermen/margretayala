-- Solo cambia los textos originales de los registros que crea la carga de ejemplo.
UPDATE customers SET name = 'Luis'
  WHERE id = '3aa33e43-9319-4d39-844c-e392f55795f2' AND name = 'Luis Demo';

UPDATE orders SET customer_name = 'Luis'
  WHERE id = 'd6fbf437-b90f-4db0-a7f1-650663d647a1' AND customer_name = 'Luis Demo';

UPDATE order_items SET description = 'Camisa a medida'
  WHERE order_id = 'd6fbf437-b90f-4db0-a7f1-650663d647a1'
    AND position = 1 AND description = 'Camisa a medida de ejemplo';

UPDATE quotes SET description = 'Camisa a medida'
  WHERE id = '484b51bf-7d1a-413f-b05d-b27a3ffb27ad' AND description = 'Camisa a medida de ejemplo';

UPDATE quote_publications SET description = 'Camisa a medida'
  WHERE id = '082a11a3-4d5b-4f85-b0ac-e668c96aa49f' AND description = 'Camisa a medida de ejemplo';
