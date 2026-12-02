// A pure function: same input, same output, no React. Easy to test.
export function validateCheckout(values) {
    const errors = {}

    if (values.name.trim().length < 3) 
        errors.name = 'Enter your name (at least 3 characters).'
    
    if (!values.mahallah) 
        errors.mahallah = 'Choose your mahallah.'
    
    if (!values.pickupTime) {
        errors.pickupTime = 'Choose a pickup time.'
    } else if (values.pickupTime < '08:00' || values.pickupTime > '22:00') {
        errors.pickupTime = 'Pickup must be between 8:00 am and 10:00 pm.'
    }

    return errors
}
