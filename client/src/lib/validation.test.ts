import { describe, expect, it } from 'vitest';
import { phoneIsValid, validateAll, type EnquiryForm } from './validation';

const base: EnquiryForm = {
  name: 'Asha',
  phone: '98765 43210',
  email: '',
  format: 'studio',
  onlineFormat: '',
  program: '',
  preferredTime: '',
  startDate: '',
  intent: 'enquiry',
  message: '',
  consent: true,
};

describe('client validation mirrors the server', () => {
  it('accepts Indian and international phones', () => {
    expect(phoneIsValid('98765 43210')).toBe(true);
    expect(phoneIsValid('+44 7700 900123')).toBe(true);
    expect(phoneIsValid('12ab')).toBe(false);
    expect(phoneIsValid('12345')).toBe(false);
  });
  it('passes a valid form', () => expect(validateAll(base)).toEqual({}));
  it('flags required fields', () => {
    const e = validateAll({ ...base, name: '', phone: '', format: '', consent: false });
    expect(Object.keys(e).sort()).toEqual(['consent', 'format', 'name', 'phone']);
  });
  it('needs an online format for online enquiries', () => {
    expect(validateAll({ ...base, format: 'online' }).onlineFormat).toBeTruthy();
  });
  it('rejects a malformed email', () => expect(validateAll({ ...base, email: 'nope' }).email).toBeTruthy());
});
