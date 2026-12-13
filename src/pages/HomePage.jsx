import { useEffect } from "react";
import { useLocation } from "react-router";
import useVendors from "../hooks/useVendors.js";
import VendorCard from "../components/VendorCard.jsx";
import TodaysSpecials from "../components/TodaysSpecials.jsx";
import { Loading, ErrorMessage } from "../components/Status.jsx";

function HomePage() {
    const { vendors, loading, error, reload } = useVendors();
    const location = useLocation();

    useEffect(() => {
        if (
            new URLSearchParams(location.search).get("special") === "1" &&
            !loading
        ) {
            document
                .getElementById("daily-specials")
                ?.scrollIntoView({ behavior: "smooth" });
        }
    }, [location.search, loading]);
    
    if (loading) return <Loading />;
    if (error) return <ErrorMessage message={error} onRetry={reload} />;
    if (vendors.length === 0) {
        return <p className="muted">No vendors available.</p>;
    }

    return (
        <>
            <TodaysSpecials vendors={vendors} />

            <section>
                <h2 className="section-title">Choose a vendor</h2>
                <div className="vendor-grid">
                    {vendors.map((vendor) => (
                        <VendorCard key={vendor.id} vendor={vendor} />
                    ))}
                </div>
            </section>
        </>
    );
}

export default HomePage;
