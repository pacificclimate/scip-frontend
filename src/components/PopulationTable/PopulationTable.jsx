import { useState } from 'react';
import { map } from 'lodash';
import Table from 'react-bootstrap/Table';
import './PopulationTable.css';

const columns = [
    { field: 'species', label: 'Species' },
    { field: 'code', label: 'Code' },
    { field: 'name', label: 'Name' },
];
const defaultSort = { field: 'species', direction: 'asc' };
const collator = new Intl.Collator('en', { numeric: true });

export function PopulationTable({ populations }) {
    const [sort, setSort] = useState(defaultSort);

    // An empty response means no populations were recorded in this region.
    if (Array.isArray(populations) && populations.length === 0) {
        return <p className="text-start">No salmon populations recorded at this location</p>;
    }

    const rows = map(populations, (population, id) => ({
        id,
        species: population.subgroup ? `${population.common_name} - ${population.subgroup}` : population.common_name,
        code: population.conservation_unit.code,
        name: population.conservation_unit.name,
    }));
    const direction = sort.direction === 'asc' ? 1 : -1;
    rows.sort((first, second) => {
        const byColumn = collator.compare(first[sort.field], second[sort.field]);
        return direction * byColumn || collator.compare(first.code, second.code);
    });

    function sortBy(field) {
        setSort(current => {
            if (current.field !== field) return { field, direction: 'asc' };
            if (current.direction === 'asc') return { field, direction: 'desc' };
            return defaultSort;
        });
    }

    return (
        <div className="text-start">
            <p>
                <strong>Salmon population in selected area</strong>
                <br />
                Only populations with associated indicator data are selectable on the conservation unit menu.
            </p>
            <div className="overflow-auto" style={{ maxHeight: '400px' }}>
                <Table hover size="sm" className="population-table mb-0" aria-label="Salmon population in selected area">
                    <thead className="sticky-top table-light">
                        <tr>
                            {columns.map(({ field, label }) => {
                                const direction = sort.field === field ? sort.direction : null;
                                const sortLabel = direction === 'asc' ? 'ascending' : 'descending';
                                return (
                                    <th key={field} scope="col" aria-sort={direction ? sortLabel : undefined}>
                                        <button type="button" className="btn btn-sm px-0 fw-semibold" onClick={() => sortBy(field)}>
                                            {label}
                                            {direction && <span className="ms-1" aria-hidden="true">{direction === 'asc' ? '↑' : '↓'}</span>}
                                        </button>
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map(({ id, species, code, name }) => (
                            <tr key={id}>
                                <td>{species}</td>
                                <td>{code}</td>
                                <td>{name}</td>
                            </tr>
                        ))}
                    </tbody>
                </Table>
            </div>
        </div>
    );
}
