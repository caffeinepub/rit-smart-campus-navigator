import Order "mo:core/Order";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Array "mo:core/Array";
import Text "mo:core/Text";

actor {
  type CampusLocation = {
    name : Text;
    description : Text;
    category : Text;
    positionCoordinates : (Int, Int);
  };

  module CampusLocation {
    public func compare(location1 : CampusLocation, location2 : CampusLocation) : Order.Order {
      Text.compare(location1.name, location2.name);
    };
  };

  type EmergencyContact = {
    name : Text;
    phoneNumber : Text;
  };

  module EmergencyContact {
    public func compare(contact1 : EmergencyContact, contact2 : EmergencyContact) : Order.Order {
      switch (Text.compare(contact1.name, contact2.name)) {
        case (#equal) { Text.compare(contact1.phoneNumber, contact2.phoneNumber) };
        case (order) { order };
      };
    };

    public func compareByPhone(contact1 : EmergencyContact, contact2 : EmergencyContact) : Order.Order {
      switch (Text.compare(contact1.phoneNumber, contact2.phoneNumber)) {
        case (#equal) { Text.compare(contact1.name, contact2.name) };
        case (order) { order };
      };
    };
  };

  let locations = Map.empty<Text, CampusLocation>();
  let emergencyContacts = Map.empty<Text, EmergencyContact>();

  public shared ({ caller }) func addLocation(
    name : Text,
    description : Text,
    category : Text,
    positionCoordinates : (Int, Int)
  ) : async () {
    let newLocation : CampusLocation = {
      name;
      description;
      category;
      positionCoordinates;
    };
    if (locations.containsKey(name)) {
      Runtime.trap("Location with this name already exists");
    };
    locations.add(name, newLocation);
  };

  public shared ({ caller }) func addEmergencyContact(name : Text, phoneNumber : Text) : async () {
    let newContact : EmergencyContact = {
      name;
      phoneNumber;
    };
    if (emergencyContacts.containsKey(name)) {
      Runtime.trap("Contact with this name already exists");
    };
    emergencyContacts.add(name, newContact);
  };

  public query ({ caller }) func getAllLocations() : async [CampusLocation] {
    locations.values().toArray().sort();
  };

  public query ({ caller }) func getLocationsByCategory(category : Text) : async [CampusLocation] {
    locations.toArray().filter(func((_, location)) { location.category == category }).map(func((_, location)) { location });
  };

  public query ({ caller }) func getAllEmergencyContacts() : async [EmergencyContact] {
    emergencyContacts.values().toArray().sort();
  };

  public query ({ caller }) func getEmergencyContactsSortedByPhone() : async [EmergencyContact] {
    emergencyContacts.values().toArray().sort(EmergencyContact.compareByPhone);
  };
};
