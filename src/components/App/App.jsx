import config from '../../config.js';
// App.js - highest level component of the SCIP system. 
// Has three children:  
// AreaDisplay helps the user specify the area of interest (watershed, conservation unit, etc)
//     and displays categorical data about the selected area
// DataDisplay displays graphs showing qualitative data about the indictoars of the
//     selected area
// MapDisplay displays visual information about the area - colour coded indicators, 
//    boundaries, etc.
// 
// App.js lays out the three main components and keeps track of the selected region, updating
// them when it changes.

import './App.css';
import pcic_logo from '../../assets/pcic_logo.png';

import {Container, Row, Col} from 'react-bootstrap';
import DataDisplay from '../DataDisplay/DataDisplay.jsx';
import MapDisplay from '../MapDisplay/MapDisplay.jsx';
import AreaDisplay from '../AreaDisplay/AreaDisplay.jsx';
import React, {useState, useEffect, useCallback} from 'react';
import useStore from '../../store/useStore.js';
import {getIndicatorMapOptions} from '../../data-services/public.js';
import {getHelpTexts} from '../../data-services/public.js';

function App() {
  const [{ region, selectedOutlet }, setSelection] = useState({ region: null, selectedOutlet: null });


  //load-once-per-app config files
  const storeIndicatorOptions = useStore((state) => state.setIndicatorOptions);
  const storeHelp = useStore((state) => state.setHelpText);


  //load config files into zustand for components
    useEffect(() => {
        getIndicatorMapOptions().then((options) => storeIndicatorOptions(options));
        getHelpTexts().then((texts) => storeHelp(texts));
    }, []);

  const handleRegionChange = useCallback((region, outlet = null) => {
      setSelection(current => {
          if (outlet && outlet !== current.selectedOutlet) return current;
          return { region, selectedOutlet: outlet };
      });
  }, []);

  const handleOutletChange = useCallback(outlet => {
      setSelection(current => {
          if (outlet === current.selectedOutlet) return current;
          return { region: null, selectedOutlet: outlet };
      });
  }, []);

  return (
    <div className="App">
      <div className="Header">
        <a href='https://pacificclimate.org/'>
          <img 
            src={pcic_logo}
            width='328'
            height='38'
            alt='Pacific Climate Impacts Consortium'
          />
        </a>
        <div className="Title">
          <h1>Salmon Climate Impacts Portal</h1>
        </div>
        <div className="Help">
            <a href={`${config.PUBLIC_URL}/general_help.pdf`} target={"_blank"} rel="noreferrer">General Help</a>
        </div>
      </div>
      <Container fluid>
        <Row>
          <Col lg={6} md={6}>
            <MapDisplay
              region={region}
              onSelectOutlet={handleOutletChange}
              selectedOutlet={selectedOutlet}
            />
            <hr />
            <AreaDisplay
              onChangeRegion={handleRegionChange}
              region={region}
              selectedOutlet={selectedOutlet}
            />
          </Col>
          <Col lg={6} md={6}>
            <DataDisplay
              region={region}
            />
          </Col>
        </Row>
      </Container>
    </div>
  );
}

export default App;
