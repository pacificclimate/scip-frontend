import '@geoman-io/leaflet-geoman-free';
import L from 'leaflet';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Circle, Trash } from 'react-bootstrap-icons';
import { useMap } from 'react-leaflet';
import './OutletControl.css';

export default function OutletControl({ selectedOutlet, onSelectOutlet }) {
    const map = useMap();
    const container = useMemo(() => L.DomUtil.create('div', 'leaflet-bar outlet-control'), []);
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
        <div role="group" aria-label="Map outlet controls">
            <button type="button" title={drawing ? 'Cancel outlet placement' : 'Place outlet'}
                aria-label="Place outlet" aria-pressed={drawing} onClick={toggleDrawing}>
                <Circle size={16} aria-hidden="true" />
            </button>
            <button type="button" title="Remove outlet" aria-label="Remove outlet"
                disabled={!selectedOutlet} onClick={() => onSelectOutlet(null)}>
                <Trash size={16} aria-hidden="true" />
            </button>
        </div>,
        container,
    );
}
