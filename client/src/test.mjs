import React from 'react';
import Sidebar from './component/Sidebar';
import { Routes, Route} from 'react-router-dom';

const App = () => {
  return (
    <Routes>
        <Route path='/Sidebar' element={<Sidebar/>}></Route>
    </Routes>
  );
};

export default App;