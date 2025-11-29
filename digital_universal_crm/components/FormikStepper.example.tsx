import React from 'react';
import { FormikStepper, FormikStep } from './FormikStepper';
import { TextField } from '@mui/material';
import * as Yup from 'yup';

/**
 * Example: Using FormikStepper for multi-step forms
 * 
 * Demonstrates:
 * - Step-by-step validation
 * - Progress tracking
 * - Form value persistence
 */
function RegistrationForm() {
  return (
    <FormikStepper
      initialValues={{
        email: '',
        password: '',
        firstName: '',
        lastName: '',
        company: '',
      }}
      onSubmit={async (values) => {
        console.log('Form submitted:', values);
        // Handle form submission
      }}
    >
      <FormikStep
        label="Account"
        validationSchema={Yup.object({
          email: Yup.string()
            .email('Invalid email')
            .required('Email is required'),
          password: Yup.string()
            .min(8, 'Password must be at least 8 characters')
            .required('Password is required'),
        })}
      >
        <TextField name="email" label="Email" fullWidth />
        <TextField name="password" label="Password" type="password" fullWidth />
      </FormikStep>

      <FormikStep
        label="Personal"
        validationSchema={Yup.object({
          firstName: Yup.string().required('First name is required'),
          lastName: Yup.string().required('Last name is required'),
        })}
      >
        <TextField name="firstName" label="First Name" fullWidth />
        <TextField name="lastName" label="Last Name" fullWidth />
      </FormikStep>

      <FormikStep
        label="Company"
        validationSchema={Yup.object({
          company: Yup.string().required('Company name is required'),
        })}
      >
        <TextField name="company" label="Company Name" fullWidth />
      </FormikStep>
    </FormikStepper>
  );
}

export default RegistrationForm;

