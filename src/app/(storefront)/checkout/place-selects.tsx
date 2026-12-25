'use client'

import { useState, type ReactNode } from 'react'
import { bdDistricts, bdThanas } from '@/modules/orders/client'

const Pick = ({
  id,
  label,
  children,
  ...rest
}: {
  id: string
  label: string
  children: ReactNode
  disabled?: boolean
  onChange?: (e: { target: { value: string } }) => void
}) => (
  <div className="flex flex-col gap-1.5">
    <label htmlFor={id} className="text-sm font-semibold">
      {label}
    </label>
    <select
      id={id}
      name={id}
      required
      defaultValue=""
      className="min-h-11 min-w-0 rounded-control border border-line bg-surface px-3 disabled:opacity-60"
      {...rest}
    >
      {children}
    </select>
  </div>
)

// Most orders go to Dhaka: it leads the list, the rest follow by name.
const districts = [...bdDistricts].sort(
  (a, b) => Number(b.en === 'Dhaka') - Number(a.en === 'Dhaka'),
)

/** The address as two lists: the district, then that district's thanas and upazilas. */
export const PlaceSelects = ({ labels: L }: { labels: Record<string, string> }) => {
  const [district, setDistrict] = useState('')
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Pick id="district" label={L.district!} onChange={(e) => setDistrict(e.target.value)}>
        <option value="">{L.pickDistrict}</option>
        {districts.map((d) => (
          <option key={d.en} value={d.en}>
            {d.en} ({d.bn})
          </option>
        ))}
      </Pick>
      {/* A new district starts the thana list over. */}
      <Pick key={district} id="area" label={L.area!} disabled={!district}>
        <option value="">{district ? L.pickThana : L.pickDistrictFirst}</option>
        {(bdThanas[district] ?? []).map(([en, bn]) => (
          <option key={en} value={en}>
            {en} ({bn})
          </option>
        ))}
      </Pick>
    </div>
  )
}
