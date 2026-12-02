import { useState } from "react";
import { validateCheckout } from "../validation.js";

const MAHALLAHS = [
    "Ali",
    "Aminah",
    "Faruq",
    "Asiah",
    "Bilal",
    "Siddiq",
    "Hafsa",
    "Uthman",
    "Zubair",
];

function CheckOutForm({ defaultName = "", onPlaceOrder }) {
    const [values, setValues] = useState({
        name: defaultName,
        mahallah: "",
        pickupTime: "",
    });

    const [errors, setErrors] = useState({});

    function handleChange(event) {
        const { name, value } = event.target;

        setValues((prev) => ({
            ...prev,
            [name]: value,
        }));
    }

    function handleSubmit(event) {
        event.preventDefault();

        const found = validateCheckout(values);
        setErrors(found);

        if (Object.keys(found).length === 0) {
            onPlaceOrder({
                name: values.name.trim(),
                mahallah: values.mahallah,
                pickupTime: values.pickupTime,
            });
        }
    }

    return (
        <form className="card form" onSubmit={handleSubmit} noValidate>
            <h3>Checkout</h3>

            <label htmlFor="name">Name</label>

            <input
                id="name"
                name="name"
                type="text"
                value={values.name}
                onChange={handleChange}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "name-error" : undefined}
            />

            {errors.name && (
                <p id="name-error" className="field-error">
                    {errors.name}
                </p>
            )}

            <label htmlFor="mahallah">Mahallah</label>

            <select
                id="mahallah"
                name="mahallah"
                value={values.mahallah}
                onChange={handleChange}
                aria-invalid={Boolean(errors.mahallah)}
                aria-describedby={
                    errors.mahallah ? "mahallah-error" : undefined
                }
            >
                <option value="">Select…</option>

                {MAHALLAHS.map((mahallah) => (
                    <option key={mahallah} value={mahallah}>
                        {mahallah}
                    </option>
                ))}
            </select>

            {errors.mahallah && (
                <p id="mahallah-error" className="field-error">
                    {errors.mahallah}
                </p>
            )}

            <label htmlFor="pickupTime">Pickup time</label>

            <input
                id="pickupTime"
                name="pickupTime"
                type="time"
                min="08:00"
                max="22:00"
                value={values.pickupTime}
                onChange={handleChange}
                aria-invalid={Boolean(errors.pickupTime)}
                aria-describedby={
                    errors.pickupTime ? "pickupTime-error" : undefined
                }
            />

            {errors.pickupTime && (
                <p id="pickupTime-error" className="field-error">
                    {errors.pickupTime}
                </p>
            )}

            <button type="submit" className="btn">
                Place order
            </button>
        </form>
    );
}

export default CheckOutForm;
