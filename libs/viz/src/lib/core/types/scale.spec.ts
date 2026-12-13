import { scaleBand, scaleLinear, scalePoint, scaleUtc } from 'd3';
import { getBandwidth } from './scale';

describe('getBandwidth()', () => {
  it('returns the bandwidth of a band scale', () => {
    const scale = scaleBand(['a', 'b'], [0, 100]);
    expect(getBandwidth(scale)).toEqual(50);
  });

  it('returns 0 for a point scale', () => {
    const scale = scalePoint(['a', 'b'], [0, 100]);
    expect(getBandwidth(scale)).toEqual(0);
  });

  it('throws an error that names a band scale if given a linear scale', () => {
    const scale = scaleLinear([0, 1], [0, 100]);
    expect(() => getBandwidth(scale)).toThrowError(/Expected a band scale/);
  });

  it('throws an error that names a band scale if given a time scale', () => {
    const scale = scaleUtc([new Date(0), new Date(1)], [0, 100]);
    expect(() => getBandwidth(scale)).toThrowError(/Expected a band scale/);
  });
});
