import os
import sys
from dotenv import load_dotenv
from pymongo import MongoClient

# Load .env from backend directory to get MONGO_API_KEY
backend_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "backend")
env_path = os.path.join(backend_dir, ".env")

if os.path.exists(env_path):
    load_dotenv(env_path)
    print(f"Loaded environment variables from: {env_path}")
else:
    print(f"WARNING: backend/.env not found at {env_path}")

# Configure dnspython to use public DNS servers to bypass slow local DNS timeouts
try:
    import dns.resolver
    dns.resolver.default_resolver = dns.resolver.Resolver(configure=False)
    dns.resolver.default_resolver.nameservers = ['8.8.8.8', '1.1.1.1']
    dns.resolver.default_resolver.timeout = 2.0
    dns.resolver.default_resolver.lifetime = 2.0
    print("DNS Resolver configured to use public DNS servers.")
except Exception as dns_err:
    print(f"Could not configure custom DNS resolver: {dns_err}")

MONGO_API_KEY = os.getenv("MONGO_API_KEY")

if not MONGO_API_KEY:
    print("Error: MONGO_API_KEY is not defined in .env")
    sys.exit(1)

try:
    print("Connecting to MongoDB Atlas...")
    client = MongoClient(MONGO_API_KEY, serverSelectionTimeoutMS=5000)
    db = client.get_default_database("easylyf")
    client.admin.command('ping')
    print("Connection successful.")

    collection_name = "chat_sessions"
    if collection_name in db.list_collection_names():
        print(f"Dropping collection: {collection_name}...")
        db[collection_name].drop()
        print(f"Successfully dropped collection: {collection_name}")
    else:
        print(f"Collection {collection_name} does not exist. Skipping.")

    print("\nMongoDB chat sessions cleanup completed successfully.")

except Exception as e:
    print(f"Error occurred during MongoDB cleanup: {e}")
    sys.exit(1)
