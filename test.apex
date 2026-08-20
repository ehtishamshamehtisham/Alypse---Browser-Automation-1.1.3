Map<String, Schema.SObjectField> fields = Schema.SObjectType.PermissionSet.fields.getMap();
for (String fieldName : fields.keySet()) {
    if (fieldName.contains('message') || fieldName.contains('msg') || fieldName.contains('initiate')) {
        System.debug(fieldName);
    }
}
