import config from '../../config.js';
// Displays a leaflet map with an ncWMS data layer. 
// Upon receiving a watershed, displays a data overlay (ncWMS), and geoJSON objects
// representing the watershed boundary (from watershed object), as well as
// path to the sea and stream connectivity within the watershed (from PCEX API).

import { BCBaseMap, EEZLayer } from 'pcic-react-leaflet-components';
import { useMemo } from 'react';
import SimpleGeoJSON from '../SimpleGeoJSON/SimpleGeoJSON.jsx';
import { WMSTileLayer } from 'react-leaflet';
import OutletControl from './OutletControl.jsx';
import useStore from '../../store/useStore.js';

// Keep the BC Albers map within the geographic
// extent it is intended to show; 
const mapBounds = [
  [45, -145],
  [65, -105]
];


function DataMap({regionBoundary, downstream, onSelectOutlet, selectedOutlet, dataset}) {
  const viewport = BCBaseMap.initialViewport;
  // indicator display options loaded from a config file - used for max and min
  const indicatorOptions = useStore((state) => state.indicatorOptions);

  
  //convert the geoJSON to a Feature so it can be displayed on the map.
  const boundaryFeature = regionBoundary ? {
      type: "Feature",
      geometry: regionBoundary
  } : null;

  const downstreamFeature = downstream ? {
      type: "Feature",
      properties: {test: "test"},
      geometry: {
          type: "LineString",
          coordinates: downstream.boundary.geometry.coordinates
      }
  } : null;
  
  const { file, variable, time, styles, logscale } = dataset ?? {};
  const indicator = indicatorOptions?.[variable];

  // React-Leaflet redraws WMS tiles whenever the params object changes identity.
  const wmsParams = useMemo(() => ({
    layers: `x${file}/${variable}`,
    time,
    styles,
    logscale,
    ...(indicator && { colorscalerange: `${indicator.minimum},${indicator.maximum}` }),
  }), [file, variable, time, styles, logscale, indicator]);

  if (dataset && !indicator) {
    console.log(`WARNING: missing configuration data for indicator ${variable}`);
  }

  return (
    <div className="DataMap">
        <BCBaseMap
          id={"map"}
          baseMapTilesUrl={config.REACT_APP_BC_BASE_MAP_TILES_URL}
          zoom={viewport.zoom}
          center={viewport.center}
          minZoom={4}
          maxBounds={mapBounds}
          maxBoundsViscosity={1.0}
        >
          <EEZLayer url={config.REACT_APP_EEZ_GEOJSON_URL} />
          <SimpleGeoJSON data={boundaryFeature} fill={false} color="#000000"/>
          <SimpleGeoJSON data={downstreamFeature} fill={false} color="#6699FF"/>
          <OutletControl selectedOutlet={selectedOutlet} onSelectOutlet={onSelectOutlet} />
          {dataset &&
          <WMSTileLayer
            url={config.REACT_APP_NCWMS_URL}
            format={'image/png'}
            minZoom={4}
            noWrap={true}
            transparent={true}
            version={'1.1.1'}
            opacity={dataset.opacity}
            params={wmsParams}

            bounds={[
              [48, -139],
              [61, -114]
            ]}
          />
          }
        </BCBaseMap>
    </div>
  );
}

export default DataMap;
