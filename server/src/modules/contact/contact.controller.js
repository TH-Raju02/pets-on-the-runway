import ContactMessage from './contact.model.js';
import { Validator } from '../../shared/utils/validate.js';
import * as mail from '../../shared/email.js';

export const fakeContact = () => ({ message: 'Message received' });

export async function createContact(req, res) {
  const v = new Validator(req.body);
  const b = v.body;
  const data = {
    name: v.str(b, 'name', { label: 'Name', max: 120 }),
    email: v.email(b, 'email'),
    message: v.str(b, 'message', { label: 'Message', max: 5000 }),
  };
  v.done();
  const doc = await ContactMessage.create(data);
  mail.notifyNewContact(doc);
  res.status(201).json({ message: 'Message received' });
}
