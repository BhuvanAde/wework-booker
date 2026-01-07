// Space Type Selector Component
import { SPACE_TYPES } from '../types'

interface SpaceTypeSelectorProps {
    selectedType: number
    onSelect: (type: number) => void
}

export function SpaceTypeSelector({ selectedType, onSelect }: SpaceTypeSelectorProps) {
    return (
        <div className="form-group">
            <label className="form-label">Space Type</label>
            <select
                className="form-select"
                value={selectedType}
                onChange={(e) => onSelect(Number(e.target.value))}
            >
                {SPACE_TYPES.map(type => (
                    <option key={type.id} value={type.id}>
                        {type.name} - {type.description}
                    </option>
                ))}
            </select>
        </div>
    )
}
