// handling input of numbers with commas for monetary values
// normalizes input, validates format and updates nested state

interface NestedObject {
  [key: string]: any;
}

// validate format with comma
const validateCommaInput = (value: string) => {
  const regex = /^\d*(,\d?)?$/;
  return regex.test(value);
};

export const handleCommaInputChange = (
  path: string,
  value: string,
  setState: (prevData: any) => void
) => {
  // first clean value from currency symbols
  let cleanValue = value.replace(/[₽%]/g, '');

  // replace dots with commas for consistency
  cleanValue = cleanValue.replace(/\./g, ',');

  // remove .00 or ,00 at end of value
  cleanValue = cleanValue.replace(/[,.]00$/, '');

  // handle multiple commas - keep only first
  const commaIndex = cleanValue.indexOf(',');
  if (commaIndex !== -1) {
    cleanValue =
      cleanValue.slice(0, commaIndex + 1) +
      cleanValue.slice(commaIndex + 1).replace(/,/g, '');
  }

  // if more than two digits after comma - trim to two
  if (commaIndex !== -1 && commaIndex < cleanValue.length - 3) {
    cleanValue = cleanValue.substring(0, commaIndex + 3);
  }

  // remove leading zeros if there are other digits after (but not comma)
  if (
    cleanValue.startsWith('0') &&
    cleanValue.length > 1 &&
    cleanValue[1] !== ','
  ) {
    cleanValue = cleanValue.replace(/^0+/, '');
  }

  // if field empty or only comma - set to 0
  if (cleanValue === '' || cleanValue === ',') {
    cleanValue = '0';
  }

  // if value valid - update state
  if (validateCommaInput(cleanValue)) {
    setState((prevData: any) => {
      // split path into keys to access nested field
      const keys: string[] = path.split('.');
      const lastKey: string | undefined = keys.pop();

      // create nested objects if they don't exist
      const lastObj: NestedObject = keys.reduce(
        (obj: NestedObject, key: string) => {
          if (!obj[key]) {
            obj[key] = {};
          }
          return obj[key] as NestedObject;
        },
        prevData as unknown as NestedObject
      );

      // set value to target field
      if (lastKey) {
        lastObj[lastKey] = cleanValue;
      }

      // return new object for proper state update
      return { ...prevData };
    });
  }
};
