// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title AgrofyTraceability
 * @dev Supply chain traceability for agricultural products
 */
contract AgrofyTraceability {
    
    address public owner;
    
    enum Stage { Registered, Distributed, Retailed, Consumed }
    
    struct StageRecord {
        Stage stage;
        string actorName;
        uint256 timestamp;
        string notes;
    }
    
    struct Product {
        string productId;
        string farmerName;
        string origin;
        uint256 registeredAt;
        Stage currentStage;
        bool exists;
        StageRecord[] stageHistory;
    }
    
    mapping(string => Product) private products;
    string[] public productIds;
    
    event ProductRegistered(
        string indexed productId,
        string farmerName,
        string origin,
        uint256 timestamp
    );
    
    event StageUpdated(
        string indexed productId,
        Stage newStage,
        string actorName,
        uint256 timestamp
    );
    
    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner can call this");
        _;
    }
    
    modifier productExists(string memory productId) {
        require(products[productId].exists, "Product does not exist");
        _;
    }
    
    constructor() {
        owner = msg.sender;
    }
    
    /**
     * @dev Register a new agricultural product
     */
    function registerProduct(
        string memory productId,
        string memory farmerName,
        string memory origin,
        uint256 timestamp
    ) external returns (bool) {
        require(!products[productId].exists, "Product already registered");
        require(bytes(productId).length > 0, "Product ID required");
        require(bytes(farmerName).length > 0, "Farmer name required");
        
        Product storage p = products[productId];
        p.productId = productId;
        p.farmerName = farmerName;
        p.origin = origin;
        p.registeredAt = timestamp > 0 ? timestamp : block.timestamp;
        p.currentStage = Stage.Registered;
        p.exists = true;
        
        p.stageHistory.push(StageRecord({
            stage: Stage.Registered,
            actorName: farmerName,
            timestamp: p.registeredAt,
            notes: "Product registered by farmer"
        }));
        
        productIds.push(productId);
        
        emit ProductRegistered(productId, farmerName, origin, p.registeredAt);
        return true;
    }
    
    /**
     * @dev Update the supply chain stage of a product
     */
    function updateStage(
        string memory productId,
        string memory stage,
        string memory actorName,
        uint256 timestamp
    ) external productExists(productId) returns (bool) {
        Product storage p = products[productId];
        
        Stage newStage;
        if (keccak256(bytes(stage)) == keccak256(bytes("distributor"))) {
            require(p.currentStage == Stage.Registered || p.currentStage == Stage.Distributed, "Must be at Registered or Distributed stage");
            newStage = Stage.Distributed;
        } else if (keccak256(bytes(stage)) == keccak256(bytes("retailer"))) {
            require(p.currentStage == Stage.Distributed, "Must be at Distributed stage");
            newStage = Stage.Retailed;
        } else if (keccak256(bytes(stage)) == keccak256(bytes("consumer"))) {
            require(p.currentStage == Stage.Retailed, "Must be at Retailed stage");
            newStage = Stage.Consumed;
        } else {
            revert("Invalid stage");
        }
        
        p.currentStage = newStage;
        uint256 ts = timestamp > 0 ? timestamp : block.timestamp;
        
        p.stageHistory.push(StageRecord({
            stage: newStage,
            actorName: actorName,
            timestamp: ts,
            notes: string(abi.encodePacked("Updated to ", stage, " stage"))
        }));
        
        emit StageUpdated(productId, newStage, actorName, ts);
        return true;
    }
    
    /**
     * @dev Get product basic info
     */
    function getProduct(string memory productId) 
        external 
        view 
        productExists(productId) 
        returns (
            string memory pid,
            string memory farmerName,
            string memory origin,
            uint256 registeredAt,
            uint8 currentStage
        ) 
    {
        Product storage p = products[productId];
        return (p.productId, p.farmerName, p.origin, p.registeredAt, uint8(p.currentStage));
    }
    
    /**
     * @dev Get stage history count for a product
     */
    function getStageHistoryCount(string memory productId) 
        external 
        view 
        productExists(productId) 
        returns (uint256) 
    {
        return products[productId].stageHistory.length;
    }
    
    /**
     * @dev Get a specific stage record
     */
    function getStageRecord(string memory productId, uint256 index)
        external
        view
        productExists(productId)
        returns (uint8 stage, string memory actorName, uint256 timestamp, string memory notes)
    {
        StageRecord storage record = products[productId].stageHistory[index];
        return (uint8(record.stage), record.actorName, record.timestamp, record.notes);
    }
    
    /**
     * @dev Get total registered products
     */
    function getTotalProducts() external view returns (uint256) {
        return productIds.length;
    }
    
    /**
     * @dev Check if product is registered
     */
    function isProductRegistered(string memory productId) external view returns (bool) {
        return products[productId].exists;
    }
}
