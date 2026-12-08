import { useNavigate } from "react-router";
import "../../index.css"
export default function MatterPage() {
    const navigate = useNavigate();

    return (
        <div className="flex flex-col flex-1 p-8">
            <div className="flex flex-col items-start gap-4">
                
                <h1 className="text-3xl font-semibold text-black">
                    Matters
                </h1>

                <button onClick={() => navigate("/matters/create")}className="button">
                    Create Matter
                </button>
            </div>
        </div>
    );
}