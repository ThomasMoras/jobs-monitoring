import { isBlank } from 'common';

const App = () => {
  return (
    <>
      <div>
        <h1>Consumming Common Package : </h1>
        <p>undefined isBlank - {isBlank(undefined) ? 'true' : 'false'}</p>
        <p>false isBlank - {isBlank(false) ? 'true' : 'false'}</p>
        <p>true isBlank - {isBlank(true) ? 'true' : 'false'}</p>
        <p>Empty object isBlank - {isBlank({}) ? 'true' : 'false'}</p>
      </div>
      <div>
        <h1>Using Express API : </h1>
      </div>
    </>
  );
};

export default App;
