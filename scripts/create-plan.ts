import Razorpay from "razorpay";
import dotenv from "dotenv";

// Load environment variables from .env
dotenv.config();

const key_id = process.env.RAZORPAY_KEY_ID;
const key_secret = process.env.RAZORPAY_KEY_SECRET;

if (!key_id || !key_secret) {
  console.error("Missing Razorpay keys in .env");
  process.exit(1);
}

const razorpay = new Razorpay({
  key_id,
  key_secret,
});

async function createPlan() {
  try {
    const plan = await razorpay.plans.create({
      period: "monthly",
      interval: 1,
      item: {
        name: "Hikari JLPT Premium",
        amount: 29900, // 299 INR in paise
        currency: "INR",
        description: "Hikari Premium Monthly Subscription",
      },
      notes: {
        course: "Japanese"
      }
    });
    
    console.log("PLAN_CREATED_SUCCESSFULLY");
    console.log(`PLAN_ID=${plan.id}`);
  } catch (error) {
    console.error("Failed to create plan:", error);
  }
}

createPlan();
