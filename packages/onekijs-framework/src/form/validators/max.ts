import { LengthValidator } from '../typings';

// a number, or a string that contains a number (the value of an input)
const isNumeric = (value: any): boolean =>
  (typeof value === 'number' && !isNaN(value)) ||
  (typeof value === 'string' && value.trim() !== '' && !isNaN(Number(value)));

const max = (max: number, message?: string): LengthValidator => {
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
        valid: value.length <= max,
        message: message ?? `Invalid value. Must contain at most ${max} element${max > 1 ? 's' : ''}`,
      };
    } else if (isNumeric(value)) {
      return {
        valid: Number(value) <= max,
        message: message ?? `Invalid value. Must be lesser than or equal to ${max}`,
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
    length: max,
  };
};

export default max;
