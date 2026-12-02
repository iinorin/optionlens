import { normalPDF, normalCDF } from '../src/normal';

describe('Normal Distribution', () => {
  describe('normalPDF', () => {
    it('should return the correct value at zero', () => {
      expect(normalPDF(0)).toBeCloseTo(0.398942, 5);
    });

    it('should be symmetric around zero', () => {
      expect(normalPDF(1)).toBeCloseTo(normalPDF(-1), 10);
    });

    it('should approach zero for large values', () => {
      expect(normalPDF(10)).toBeCloseTo(0, 10);
    });
  });

  describe('normalCDF', () => {
    it('should return 0.5 at zero', () => {
      expect(normalCDF(0)).toBeCloseTo(0.5, 7);
    });

    it('should be symmetric around zero', () => {
      expect(normalCDF(1) + normalCDF(-1)).toBeCloseTo(1, 7);
    });

    it('should approach one for large positive values', () => {
      expect(normalCDF(8)).toBeCloseTo(1, 7);
    });

    it('should approach zero for large negative values', () => {
      expect(normalCDF(-8)).toBeCloseTo(0, 7);
    });
  });
});