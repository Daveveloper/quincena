import { useState } from 'react';
import type { FormEvent } from 'react';
import { Input, Select, Button } from './ui';
import type { Moneda } from '../types';

interface TransaccionFormProps {
  tipo: 'ingreso' | 'gasto' | 'ahorro';
  onSubmit: (descripcion: string, monto: number, moneda: Moneda) => void;
  onCancel: () => void;
  initialValues?: { descripcion: string; monto: number; moneda: Moneda };
}

const tiposConfig = {
  ingreso: {
    titulo: 'Agregar Ingreso',
    color: 'text-accent',
    placeholderMonto: 'Ej: 500',
  },
  gasto: {
    titulo: 'Agregar Gasto',
    color: 'text-danger',
    placeholderMonto: 'Ej: 150',
  },
  ahorro: {
    titulo: 'Agregar Ahorro',
    color: 'text-text-muted',
    placeholderMonto: 'Ej: 100',
  },
};

export const TransaccionForm = ({ tipo, onSubmit, onCancel, initialValues }: TransaccionFormProps) => {
  const [descripcion, setDescripcion] = useState(initialValues?.descripcion ?? '');
  const [monto, setMonto] = useState(initialValues?.monto?.toString() ?? '');
  const [moneda, setMoneda] = useState<Moneda>(initialValues?.moneda ?? 'USD');
  const [errors, setErrors] = useState<{ descripcion?: string; monto?: string }>({});

  const esEdit = !!initialValues;
  const config = tiposConfig[tipo];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const newErrors: { descripcion?: string; monto?: string } = {};

    if (!descripcion.trim()) {
      newErrors.descripcion = 'La descripción es requerida';
    }

    const montoNum = parseFloat(monto);
    if (isNaN(montoNum) || montoNum <= 0) {
      newErrors.monto = 'El monto debe ser un número positivo';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit(descripcion.trim(), montoNum, moneda);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Input
        label="Descripción"
        placeholder="Ej: Salario, Alquiler, Servicios"
        value={descripcion}
        onChange={(e) => {
          setDescripcion(e.target.value);
          setErrors((prev) => ({ ...prev, descripcion: undefined }));
        }}
        error={errors.descripcion}
        autoFocus
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Monto"
          type="number"
          placeholder={config.placeholderMonto}
          value={monto}
          onChange={(e) => {
            setMonto(e.target.value);
            setErrors((prev) => ({ ...prev, monto: undefined }));
          }}
          error={errors.monto}
          min="0.01"
          step="0.01"
        />

        <Select
          label="Moneda"
          value={moneda}
          onChange={(e) => setMoneda(e.target.value as Moneda)}
          options={[
            { value: 'USD', label: '$ USD' },
            { value: 'CRC', label: '₡ CRC' },
          ]}
        />
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Cancelar
        </Button>
        <Button type="submit" className="flex-1">
          {esEdit ? 'Guardar' : 'Agregar'}
        </Button>
      </div>
    </form>
  );
};
