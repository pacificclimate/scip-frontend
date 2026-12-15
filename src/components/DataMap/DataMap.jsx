import config from '../../config.js';
// Displays a leaflet map with an ncWMS data layer. 
// Upon receiving a watershed, displays a data overlay (ncWMS), and geoJSON objects
// representing the watershed boundary (from watershed object), as well as
// path to the sea and stream connectivity within the watershed (from PCEX API).

import { BCBaseMap, EEZLayer, SetView } from 'pcic-react-leaflet-components';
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
  
  // WMSTileLayer does not update itself in response to updates made to the
  // "layer" parameter, but does update in responds to changes made to
  // parameters in the "params" objecf. Therefore, we need anything that
  // might change over the course of a user session to be in this 
  // object.
  let wmsParams = dataset ? {
    layers: `x${dataset.file}/${dataset.variable}`,
    time: dataset.time,
    styles: dataset.styles,
    logscale: dataset.logscale,
    }: {};


    //check to see if we have expected minmax available for this indicator
    if(dataset && indicatorOptions?.[dataset.variable]) {
        wmsParams["colorscalerange"] =
          `${indicatorOptions[dataset.variable].minimum},${indicatorOptions[dataset.variable].maximum}`;
    }
    else if (dataset) {
        console.log(`WARNING: missing configuration data for indicator ${dataset.variable}`);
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
          <SetView view={viewport}/>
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
