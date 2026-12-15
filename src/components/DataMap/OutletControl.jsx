import '@geoman-io/leaflet-geoman-free';
import L from 'leaflet';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Button from 'react-bootstrap/Button';
import ButtonGroup from 'react-bootstrap/ButtonGroup';
import { useMap } from 'react-leaflet';

export default function OutletControl({ selectedOutlet, onSelectOutlet }) {
    const map = useMap();
    const container = useMemo(() => L.DomUtil.create('div', 'leaflet-bar'), []);
    const outletLayer = useRef(null);
    const [drawing, setDrawing] = useState(false);

    useEffect(() => {
        const control = L.control({ position: 'topleft' });
        control.onAdd = () => container;
        L.DomEvent.disableClickPropagation(container);
        L.DomEvent.disableScrollPropagation(container);
        control.addTo(map);
        map.pm.setGlobalOptions({ exitModeOnEscape: true });

        const handlers = {
            'pm:drawstart': () => setDrawing(true),
            'pm:drawend': () => setDrawing(false),
            'pm:create': ({ shape, layer }) => {
                if (shape !== 'CircleMarker') return;
                outletLayer.current?.remove();
                outletLayer.current = layer;
                const { lat, lng } = layer.getLatLng();
                onSelectOutlet(`POINT (${lng} ${lat})`);
            },
        };
        map.on(handlers);

        return () => {
            map.off(handlers);
            map.pm.disableDraw();
            outletLayer.current?.remove();
            outletLayer.current = null;
            control.remove();
        };
    }, [container, map, onSelectOutlet]);

    useEffect(() => {
        // A dropdown selection also clears the outlet on the map.
        if (!selectedOutlet && outletLayer.current) {
            map.pm.disableDraw();
            outletLayer.current.remove();
            outletLayer.current = null;
        }
    }, [map, selectedOutlet]);

    function toggleDrawing() {
        if (drawing) {
            map.pm.disableDraw();
        } else {
            map.pm.enableDraw('CircleMarker', { snappable: false, continueDrawing: false });
        }
    }

    return createPortal(
        <ButtonGroup vertical aria-label="Map outlet controls">
            <Button variant="light" size="sm" onClick={toggleDrawing} active={drawing} aria-pressed={drawing}>
                Place outlet
            </Button>
            <Button variant="light" size="sm" onClick={() => onSelectOutlet(null)} disabled={!selectedOutlet}>
                Remove outlet
            </Button>
        </ButtonGroup>,
        container,
    );
}
