import React, { Children, ReactElement, useState } from 'react';
import { Formik, FormikConfig, FormikValues } from 'formik';
import { Box, Button, Stepper, Step, StepLabel } from '@mui/material';

/**
 * FormikStepper - Multi-step form component with validation
 * 
 * Features:
 * - Step-by-step form progression
 * - Per-step validation
 * - Progress tracking
 * - Conditional step rendering
 * - Type-safe form values
 */

interface FormikStepProps {
  label: string;
  validationSchema?: any;
  children: React.ReactNode;
}

export function FormikStep({ children }: FormikStepProps) {
  return <>{children}</>;
}

interface FormikStepperProps extends FormikConfig<FormikValues> {
  children: React.ReactNode;
}

/**
 * Multi-step form wrapper using Formik
 * 
 * Each step can have its own validation schema
 * Form values persist across steps
 * Only validates current step before proceeding
 */
export function FormikStepper({
  children,
  ...props
}: FormikStepperProps) {
  const childrenArray = Children.toArray(
    children
  ) as ReactElement<FormikStepProps>[];
  
  const [step, setStep] = useState(0);
  const [completed, setCompleted] = useState(false);
  const currentChild = childrenArray[step];

  function isLastStep() {
    return step === childrenArray.length - 1;
  }

  function isFirstStep() {
    return step === 0;
  }

  return (
    <Formik
      {...props}
      validationSchema={currentChild.props.validationSchema}
      onSubmit={async (values, helpers) => {
        if (isLastStep()) {
          // Final step - submit form
          await props.onSubmit(values, helpers);
          setCompleted(true);
        } else {
          // Move to next step
          setStep((s) => s + 1);
        }
      }}
    >
      {({ isSubmitting, values, errors, touched }) => (
        <Box>
          <Stepper activeStep={step} alternativeLabel>
            {childrenArray.map((child, index) => (
              <Step key={child.props.label} completed={step > index || completed}>
                <StepLabel>{child.props.label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          <Box sx={{ mt: 4 }}>
            {currentChild}
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
            <Button
              disabled={isFirstStep() || isSubmitting}
              onClick={() => setStep((s) => s - 1)}
            >
              Back
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={isSubmitting}
            >
              {isLastStep() ? 'Submit' : 'Next'}
            </Button>
          </Box>
        </Box>
      )}
    </Formik>
  );
}

