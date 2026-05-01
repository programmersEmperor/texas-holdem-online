import React from 'react';
import spinner from './../../assets/icons/spinning-circles.svg'
import './Loader.scss'

const Loader = ({ overlay }) => (
  <img
    className={overlay ? 'spinner-circles--overlay' : 'spinner-circles'}
    src={spinner}
    alt=""
  />
);

export default Loader;
