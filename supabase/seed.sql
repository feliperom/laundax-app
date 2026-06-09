-- Create franchises
INSERT INTO franchises (name) VALUES ('Franquia Centro'), ('Franquia Zona Sul') ON CONFLICT DO NOTHING;

-- Create packages
INSERT INTO packages (name, description, price_cents) VALUES
  ('Lavagem Simples',   'Lavagem e secagem de peças do dia a dia', 2500),
  ('Lavagem Premium',   'Lavagem, secagem e passadoria',          4500),
  ('Edredom/Cobertor',  'Lavagem de itens grandes e volumosos',   6000)
ON CONFLICT DO NOTHING;
