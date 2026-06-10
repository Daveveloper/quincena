CREATE TABLE quincenas (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre TEXT NOT NULL,
  tasa_cambio NUMERIC NOT NULL DEFAULT 540,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE transacciones (
  id UUID PRIMARY KEY,
  quincena_id UUID NOT NULL REFERENCES quincenas(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (tipo IN ('ingreso', 'gasto', 'ahorro')),
  descripcion TEXT NOT NULL,
  monto NUMERIC NOT NULL,
  moneda TEXT NOT NULL CHECK (moneda IN ('USD', 'CRC')),
  fecha TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_quincenas_user_id ON quincenas(user_id);
CREATE INDEX idx_transacciones_quincena_id ON transacciones(quincena_id);
CREATE INDEX idx_transacciones_user_id ON transacciones(user_id);

ALTER TABLE quincenas ENABLE ROW LEVEL SECURITY;
ALTER TABLE transacciones ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can CRUD their own quincenas"
  ON quincenas FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can CRUD their own transacciones"
  ON transacciones FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);
