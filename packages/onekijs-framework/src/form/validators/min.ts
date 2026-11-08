import { LengthValidator } from '../typings';

// a number, or a string that contains a number (the value of an input)
const isNumeric = (value: any): boolean =>
  (typeof value === 'number' && !isNaN(value)) ||
  (typeof value === 'string' && value.trim() !== '' && !isNaN(Number(value)));

const min = (min: number, message?: string): LengthValidator => {
  const validator = (value: any) => {
    if (Array.isArray(value)) {
      if (value.length === 0) {
        // this is managed by the required validator
        return {
          valid: true,
          message: undefined,
        };
      }

      return {
        valid: value.length >= min,
        message: message ?? `Invalid value. Must contain at least ${min} element${min > 1 ? 's' : ''}`,
      };
    } else if (isNumeric(value)) {
      return {
        valid: Number(value) >= min,
        message: message ?? `Invalid value. Must be greater than or equal to ${min}`,
      };
    }

    // do not apply to other types (an empty value is managed by the required validator)
    return {
      valid: true,
      message: undefined,
    };
  };
  return {
    validator,
    length: min,
  };
};

export default min;
